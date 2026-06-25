from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from src.schemas.predict import CreditCardFeatures, PredictionResponse
from src.services.inference import predict_default

app = FastAPI(
    title="Credit Card Risk ML Service",
    description="High-performance XGBoost inference engine with SHAP interpretability.",
    version="1.0.0"
)

# Allow cross-origin requests (useful for local development)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/v1/predict", response_model=PredictionResponse)
async def get_prediction(payload: CreditCardFeatures):
    try:
        # Offload the synchronous prediction logic
        result = predict_default(payload)
        return result
    except Exception as e:
        # Catch and return cleanly formatted errors
        raise HTTPException(status_code=500, detail=f"Inference error: {str(e)}")

@app.get("/health")
async def health_check():
    return {"status": "healthy", "model": "XGBoost loaded"}