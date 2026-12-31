"""Train and evaluate the used-car price prediction pipeline."""

from __future__ import annotations

import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.impute import SimpleImputer
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder


BACKEND_DIR = Path(__file__).resolve().parent
DATASET_PATH = BACKEND_DIR / "processed_cars.csv"
MODEL_PATH = BACKEND_DIR / "models" / "car_price_pipeline.pkl"
METRICS_PATH = BACKEND_DIR / "evaluation_metrics.json"
TARGET = "selling_price"
NUMERIC_FEATURES = ["year", "km_driven"]
CATEGORICAL_FEATURES = [
    "brand",
    "model",
    "variant",
    "fuel",
    "seller_type",
    "transmission",
    "owner",
]
FEATURES = NUMERIC_FEATURES + CATEGORICAL_FEATURES


def build_pipeline() -> Pipeline:
    preprocessor = ColumnTransformer(
        transformers=[
            (
                "numeric",
                SimpleImputer(strategy="median"),
                NUMERIC_FEATURES,
            ),
            (
                "categorical",
                Pipeline(
                    steps=[
                        ("imputer", SimpleImputer(strategy="most_frequent")),
                        ("onehot", OneHotEncoder(handle_unknown="ignore")),
                    ]
                ),
                CATEGORICAL_FEATURES,
            ),
        ],
        remainder="drop",
    )
    return Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            (
                "regressor",
                RandomForestRegressor(
                    n_estimators=250,
                    max_depth=28,
                    min_samples_leaf=2,
                    random_state=42,
                    n_jobs=-1,
                ),
            ),
        ]
    )


def train_model(dataset_path: Path = DATASET_PATH) -> dict[str, float | int]:
    if not dataset_path.is_file():
        raise FileNotFoundError(
            f"Processed dataset not found: {dataset_path}. Run preprocess.py first."
        )

    frame = pd.read_csv(dataset_path, keep_default_na=False)
    required = set(FEATURES + [TARGET, "extraction_status", "owner_category"])
    missing_columns = sorted(required - set(frame.columns))
    if missing_columns:
        raise ValueError(f"Processed dataset is missing columns: {', '.join(missing_columns)}")

    frame = frame.loc[
        (frame["extraction_status"] == "matched")
        & frame["owner_category"].ne("")
    ].copy()
    frame["owner"] = frame["owner_category"]
    frame[TARGET] = pd.to_numeric(frame[TARGET], errors="coerce")
    frame = frame.dropna(subset=FEATURES + [TARGET])
    if len(frame) < 2:
        raise ValueError("At least two completely parsed car records are required for training.")

    X = frame[FEATURES]
    y = frame[TARGET]
    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=42,
    )

    pipeline = build_pipeline()
    pipeline.fit(X_train, y_train)
    predictions = pipeline.predict(X_test)
    metrics: dict[str, float | int] = {
        "r2": float(r2_score(y_test, predictions)),
        "mae": float(mean_absolute_error(y_test, predictions)),
        "rmse": float(np.sqrt(mean_squared_error(y_test, predictions))),
        "training_rows": int(len(X_train)),
        "test_rows": int(len(X_test)),
        "parsed_rows": int(len(frame)),
    }

    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(pipeline, MODEL_PATH)
    METRICS_PATH.write_text(json.dumps(metrics, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(metrics, indent=2))
    print(f"Trained pipeline saved to {MODEL_PATH}")
    print(f"Evaluation metrics saved to {METRICS_PATH}")
    return metrics


if __name__ == "__main__":
    train_model()
