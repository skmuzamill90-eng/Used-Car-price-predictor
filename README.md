# AutoValue AI - Used Car Price Predictor

A full-stack used-car price prediction app with a React/Vite frontend and an
existing FastAPI + Scikit-learn backend.

## Project structure

```text
Used-Car-price-predictor/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CarForm.jsx
│   │   │   ├── ErrorMessage.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── PredictionResult.jsx
│   │   ├── pages/
│   │   │   ├── About.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── Predict.jsx
│   │   │   └── PredictionResultPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── styles/
│   │   │   └── global.css
│   │   ├── utils/
│   │   │   └── formatCurrency.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .env.example
├── main.py
├── train_model.py
├── car_price_model.pkl
├── requirements.txt
└── README.md
```

## React components

- `Navbar` provides desktop/mobile navigation and active route states.
- `Footer` contains project links and technology details.
- `CarForm` owns form values, validation, and submit/loading behavior.
- `LoadingSpinner` communicates request progress.
- `ErrorMessage` presents API and validation errors accessibly.
- `PredictionResult` formats and displays the exact model-generated INR value.
- `Home`, `Predict`, `PredictionResultPage`, and `About` are routed pages.
- `api.js` centralizes the FastAPI request and response/error handling.

## Backend API contract

The existing endpoint remains `POST /predict`.

Request:

```json
{
  "name": "Maruti Suzuki Swift",
  "year": 2018,
  "km_driven": 45000,
  "fuel": "Petrol",
  "transmission": "Manual",
  "owner": "First Owner"
}
```

Response:

```json
{
  "predicted_price": 495368
}
```

The backend now returns the exact rounded model output instead of an arbitrary
±10% range. React formats the number in Indian currency notation.

## Local installation

Prerequisites:

- Node.js 18 or newer
- Python 3.11 or newer

Install backend dependencies:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Install frontend dependencies:

```powershell
cd frontend
npm install
```

## Environment configuration

Create the frontend environment file:

```powershell
cd frontend
Copy-Item .env.example .env
```

Set the backend URL in `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:8000
```

For the backend CORS origin, set `ALLOWED_ORIGINS` in your shell or deployment
environment. Local Vite origins (`localhost` and `127.0.0.1` on port 5173)
are allowed by default.

```powershell
$env:ALLOWED_ORIGINS = "http://localhost:5173"
```

For production, set it to the exact React deployment origin, for example:

```env
ALLOWED_ORIGINS=https://your-react-app.example.com
```

Multiple origins can be comma-separated.

## Run locally

Start FastAPI from the repository root:

```powershell
$env:ALLOWED_ORIGINS = "http://localhost:5173"
.venv\Scripts\python.exe -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

In another terminal, start React:

```powershell
cd frontend
npm run dev
```

Open `http://localhost:5173`.

## Validate

Build the production frontend:

```powershell
cd frontend
npm run build
```

The production files are generated in `frontend/dist`.

## Deployment

### React frontend

Build with the deployed backend URL:

```env
VITE_API_BASE_URL=https://your-fastapi-service.example.com
```

Run `npm run build` and deploy `frontend/dist` to a static host such as
Vercel, Netlify, Cloudflare Pages, GitHub Pages, or an object-storage CDN.

For React Router routes, configure the host to rewrite unknown paths to
`index.html`.

### FastAPI backend

Deploy `main.py`, `requirements.txt`, and the model files to a Python host
such as Render, Railway, Fly.io, or a container platform. Set:

```env
ALLOWED_ORIGINS=https://your-react-app.example.com
```

Run the service with:

```text
uvicorn main:app --host 0.0.0.0 --port $PORT
```

The backend must run from the repository root because `main.py` loads
`car_price_model.pkl` from the working directory.

## Notes

- The model is preserved and the existing FastAPI backend is still used.
- Unknown categorical values are handled by the model pipeline's
  `handle_unknown="ignore"` preprocessing.
- The frontend is JavaScript/JSX only and does not use TypeScript or Tailwind.
