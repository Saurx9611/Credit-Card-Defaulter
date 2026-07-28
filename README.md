# Credit Risk Evaluator

A multi-tier Web and Machine Learning application designed to evaluate credit card applicant risk profiles and predict the probability of default using a high-performance **XGBoost Classifier** with **SHAP (SHapley Additive exPlanations)** interpretability.

The application maps the mathematical attributes of the underlying model (derived from medical diagnostic columns) to a realistic credit risk profile dashboard. It logs all predictions asynchronously to a MongoDB database to collect operational telemetry and analyze API performance.

---

## ⚡ System Architecture

The project is structured as a decoupled multi-service system:

```mermaid
graph TD
    A[React Frontend: Vite + Tailwind] <-->|HTTP POST /api/predict| B[Node.js API Gateway: Express]
    B <-->|HTTP POST /api/v1/predict| C[ML Microservice: FastAPI]
    B -->|Asynchronous Logging| D[(Telemetry DB: MongoDB)]
```

1. **Frontend Dashboard**: A premium, futuristic dark-theme interface that captures applicant telemetry (e.g. income source, credit history length, debt-to-income ratios) and displays default probability, risk statuses, and interactive visual impact charts generated from SHAP values.
2. **Backend API Gateway**: A Node.js proxy server handling cross-origin requests, executing API latency monitoring, forwarding payloads to the ML engine, and asynchronously pushing logs to a MongoDB collection without blocking frontend responses.
3. **ML Microservice**: A lightweight FastAPI web server running Python. It loads serialized pipelines (`preprocessor.pkl`, `xgboost_model.pkl`, and `shap_explainer.pkl`), maps features, performs inference, and calculates local feature attribution scores.

---

## 🛠️ Technology Stack

* **Frontend**: React (v19), Vite, Tailwind CSS (v4), Lucide Icons, Axios
* **API Gateway**: Node.js, Express, MongoDB (Mongoose), dotenv, Axios
* **ML Microservice**: Python (3.9+), FastAPI, XGBoost, SHAP, Scikit-Learn, Pandas, NumPy, Pydantic, Uvicorn

---

## 🚀 Setup & Execution Guide

Ensure you have **Node.js (v18+)**, **Python (3.9+)**, and a **MongoDB cluster** (or local instance) ready.

### 1. ML Microservice Setup
Navigate to the ML service directory, establish a virtual environment, install requirements, and run the FastAPI server:

```bash
# Navigate to directory
cd ml-service

# Create a virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install python dependencies
pip install -r requirements.txt

# Run the FastAPI server
uvicorn src.main:app --reload --port 8000
```
*The ML Service API will run at `http://127.0.0.1:8000`.*
*You can access the interactive Swagger documentation at `http://127.0.0.1:8000/docs`.*

### 2. Backend API Gateway Setup
Navigate to the backend directory, install the Node packages, configure your environment variables, and start the gateway:

```bash
# Navigate to directory
cd backend

# Install dependencies
npm install

# Start the server (Node.js)
npm start
```
*The Gateway will run at `http://localhost:5000`.*
*Ensure the `.env` file contains your `MONGO_URI` connection string and correct `FASTAPI_URL` pointer (preconfigured).*

### 3. Frontend Setup
Navigate to the frontend directory, install web dependencies, and spin up the Vite development server:

```bash
# Navigate to directory
cd frontend

# Install packages
npm install

# Start local dev server
npm run dev
```
*Open your browser and navigate to `http://localhost:5173` to start using the Credit Risk Evaluator.*

---

## 📊 Database Telemetry Schema

Every API request successfully sent through the Gateway logs a structured record in the MongoDB `PredictionLog` collection:

```json
{
  "_id": "ObjectId",
  "timestamp": "2026-07-28T10:47:36Z",
  "requestPayload": {
    "AGE": 60,
    "DGN": 3,
    "PRE4": 2.5,
    "PRE5": 1.2,
    "PRE6": 0,
    "PRE7": 0,
    "PRE8": 0,
    "PRE9": 0,
    "PRE10": 1,
    "PRE11": 0,
    "PRE14": 1,
    "PRE17": 0,
    "PRE19": 0,
    "PRE25": 0,
    "PRE30": 1,
    "PRE32": 0
  },
  "mlResponse": {
    "risk_score": 0.1235,
    "prediction": 0,
    "shap_values": {
      "AGE": -0.045,
      "DGN": 0.012,
      ...
    }
  },
  "latencyMs": 47,
  "clientIp": "::1"
}
```

---

## 📄 License & Notes
This project is for demonstration purposes. The underlying machine learning model is trained on a survival diagnostic dataset (Thoracic Surgery) with features mapped to representation labels of credit scoring models in the frontend application tier.
