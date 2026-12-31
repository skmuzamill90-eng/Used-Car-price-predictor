"""FastAPI application for dataset-backed car options and price predictions."""

from __future__ import annotations

import os
from datetime import datetime
from pathlib import Path

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field


BACKEND_DIR = Path(__file__).resolve().parent
DATASET_PATH = BACKEND_DIR / "processed_cars.csv"
MODEL_PATH = BACKEND_DIR / "models" / "car_price_pipeline.pkl"
FEATURE_COLUMNS = [
    "brand",
    "model",
    "variant",
    "year",
    "km_driven",
    "fuel",
    "seller_type",
    "transmission",
    "owner",
]


def load_artifacts() -> tuple[pd.DataFrame, object]:
    missing = [str(path) for path in (DATASET_PATH, MODEL_PATH) if not path.is_file()]
    if missing:
        raise RuntimeError(
            "Required backend artifacts are missing: "
            + ", ".join(missing)
            + ". Run preprocess.py and train_model.py before starting the API."
        )
    cars = pd.read_csv(DATASET_PATH, keep_default_na=False)
    cars = cars.loc[cars["extraction_status"] == "matched"].copy()
    pipeline = joblib.load(MODEL_PATH)
    return cars, pipeline


cars, model = load_artifacts()
available_combinations = set(
    cars[["brand", "model", "variant"]].itertuples(index=False, name=None)
)
option_columns = {
    "fuel": "fuel",
    "seller_type": "seller_type",
    "transmission": "transmission",
    "owner": "owner_category",
}

app = FastAPI(title="Used Car Price Predictor", version="2.0.0")
allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173",
    ).split(",")
    if origin.strip()
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


class CarDetails(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    brand: str = Field(min_length=1)
    model: str = Field(min_length=1)
    variant: str
    year: int = Field(strict=True, ge=1900, le=datetime.now().year)
    km_driven: int = Field(strict=True, ge=0)
    fuel: str = Field(min_length=1)
    seller_type: str = Field(min_length=1)
    transmission: str = Field(min_length=1)
    owner: str = Field(min_length=1)


@app.get("/")
def home() -> dict[str, str]:
    return {"message": "Used Car Price Predictor API"}


@app.get("/cars/brands")
def get_brands() -> dict[str, list[str]]:
    return {"brands": sorted(cars["brand"].unique().tolist(), key=str.casefold)}


@app.get("/cars/models/{brand}")
def get_models(brand: str) -> dict[str, list[str]]:
    if brand not in set(cars["brand"]):
        raise HTTPException(status_code=404, detail="Brand is not present in the dataset.")
    models = cars.loc[cars["brand"] == brand, "model"].unique().tolist()
    return {"models": sorted(models, key=str.casefold)}


@app.get("/cars/variants/{brand}/{model}")
def get_variants(brand: str, model: str) -> dict[str, list[str]]:
    matching = cars.loc[
        (cars["brand"] == brand) & (cars["model"] == model),
        "variant",
    ]
    if matching.empty:
        raise HTTPException(
            status_code=404,
            detail="The selected brand and model combination is not present in the dataset.",
        )
    return {"variants": sorted(matching.unique().tolist(), key=str.casefold)}


@app.get("/cars/options")
def get_options() -> dict[str, list[str]]:
    return {
        key: sorted(
            (value for value in cars[column].unique().tolist() if value),
            key=str.casefold,
        )
        for key, column in option_columns.items()
    }


@app.post("/predict")
def predict(car: CarDetails) -> dict[str, int]:
    if (car.brand, car.model, car.variant) not in available_combinations:
        raise HTTPException(
            status_code=422,
            detail="The selected brand, model, and variant combination is not available in the dataset.",
        )

    for field, column in option_columns.items():
        if getattr(car, field) not in set(cars[column]):
            raise HTTPException(
                status_code=422,
                detail=f"Selected {field.replace('_', ' ')} is not available in the dataset.",
            )

    input_data = pd.DataFrame(
        [{field: getattr(car, field) for field in FEATURE_COLUMNS}],
        columns=FEATURE_COLUMNS,
    )
    predicted_price = int(round(float(model.predict(input_data)[0])))
    return {"predicted_price": predicted_price}
