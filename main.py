from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import joblib
import os
import pandas as pd

from pydantic import BaseModel, Field
from datetime import datetime


# ==========================
# Create FastAPI App
# ==========================

app = FastAPI()

default_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://used-car-price-predictor-1-vpmk.onrender.com",
]

allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        ",".join(default_origins)
    ).split(",")
    if origin.strip()
]

# ==========================
# Enable CORS
# ==========================

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================
# Load Trained Model
# ==========================

model = joblib.load("car_price_model.pkl")


# ==========================
# Input Validation
# ==========================

class CarDetails(BaseModel):

    name: str

    year: int = Field(
        ...,
        ge=1900,
        le=datetime.now().year,
        description="Enter valid car year"
    )

    km_driven: int = Field(
        ...,
        ge=0,
        description="KM Driven cannot be negative"
    )

    fuel: str

    transmission: str

    owner: str


# ==========================
# Home API
# ==========================

@app.get("/")
def home():

    return {
        "message": "Used Car Price Predictor API"
    }


# ==========================
# Prediction API
# ==========================

@app.post("/predict")
def predict(car: CarDetails):

    input_data = pd.DataFrame(
        [{
            "name": car.name,
            "year": car.year,
            "km_driven": car.km_driven,
            "fuel": car.fuel,
            "transmission": car.transmission,
            "owner": car.owner
        }]
    )

    prediction = model.predict(input_data)
    predicted_price = int(round(float(prediction[0])))

    return {
        "predicted_price": predicted_price
    }