# Car Worth AI

A React/Vite frontend and FastAPI service that extracts car identity fields
from the Car Dekho dataset, trains a scikit-learn Random Forest pipeline, and
serves dataset-backed dependent selectors and price predictions.

## Project files

```text
backend/
  main.py                       FastAPI endpoints and request validation
  preprocess.py                 Dataset name extraction and review report
  processed_cars.csv            Generated source rows plus extracted fields
  extraction_review.csv         Unmatched names requiring review
  train_model.py                Training split, metrics, and fitted pipeline
  evaluation_metrics.json       R², MAE, RMSE, and split counts
  models/car_price_pipeline.pkl Complete preprocessing + Random Forest pipeline
frontend/
  src/components/CarForm.jsx    Dynamic form, validation, and loading/error states
  src/services/api.js           API requests and response validation
```

The original CSV is never edited. The processed output retains its original
`name` column and all original columns. Rows that cannot be parsed confidently
remain in `processed_cars.csv` with an `unmatched_model` or `unmatched_brand`
status and are listed in `extraction_review.csv`; they are not used to train or
populate selectors.

Ownership choices are grouped as **First Owner**, **Second Owner**, and
**Third or Above**. The source's Third Owner and Fourth & Above Owner records
are grouped for training. Test Drive Car records remain in the processed file
but are excluded from training and the ownership selector.

## Local setup

Requirements: Python 3.11+ and Node.js 18+.

From the repository root in PowerShell:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend\requirements.txt
```

Install frontend packages:

```powershell
Set-Location frontend
npm ci
Set-Location ..
```

## Prepare data and model

Pass the path to your existing source CSV. This reads the file without changing
it and writes the generated files under `backend\`.

```powershell
.\.venv\Scripts\python.exe backend\preprocess.py --input "C:\path\to\CAR DETAILS FROM CAR DEKHO (1).csv"
.\.venv\Scripts\python.exe backend\train_model.py
```

Training uses only rows with a successful extraction, holds out 20% for
evaluation, and saves R², MAE, and RMSE to `backend\evaluation_metrics.json`.
The persisted pickle contains the fitted categorical/numeric preprocessing and
the `RandomForestRegressor`, so prediction uses the same transformation.

## Run locally

Set the frontend origin for CORS and start FastAPI:

```powershell
$env:ALLOWED_ORIGINS = "http://localhost:5173"
.\.venv\Scripts\python.exe -m uvicorn main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
```

In another terminal:

```powershell
Set-Location frontend
$env:VITE_API_BASE_URL = "http://127.0.0.1:8000"
npm run dev
```

Open the Vite URL printed in the terminal. The dependent brand/model/variant
selectors and fuel/seller/transmission/owner options all come from the API.
Year and kilometres must be non-negative whole-number inputs (year is limited
to 1900 through the current year). `selling_price` is only used as the model
target and is never requested from the user.

## API

- `GET /cars/brands` returns parsed dataset brands.
- `GET /cars/models/{brand}` returns models for that brand.
- `GET /cars/variants/{brand}/{model}` returns variants for that combination.
- `GET /cars/options` returns actual fuel, seller, transmission, and owner values.
- `POST /predict` accepts `brand`, `model`, `variant`, `year`, `km_driven`,
  `fuel`, `seller_type`, `transmission`, and `owner`.

The prediction endpoint rejects unknown combinations and categories rather than
silently accepting selections not present in the processed dataset.

## Render deployment

Deploy the backend as a Render **Web Service** with repository root directory
`backend`, build command `pip install -r requirements.txt`, and start command:

```text
uvicorn main:app --host 0.0.0.0 --port $PORT
```

Ensure `processed_cars.csv` and `models/car_price_pipeline.pkl` are included in
the deployed backend directory. Set `ALLOWED_ORIGINS` to the exact deployed
frontend origin (comma-separated if multiple origins are needed).

Deploy `frontend` as a Render **Static Site** with build command
`npm ci && npm run build` and publish directory `dist`. Set this build
environment variable to the deployed backend URL:

```text
VITE_API_BASE_URL=https://your-backend-service.onrender.com
```

Set `ALLOWED_ORIGINS` on the backend to the static site's HTTPS origin. Vite
embeds `VITE_API_BASE_URL` at build time, so set it before the static-site build.
For local development, `frontend/.env.example` documents the local API URL.
