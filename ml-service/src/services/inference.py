import pickle
import pandas as pd
import numpy as np
import os
from src.schemas.predict import CreditCardFeatures

# Define paths relative to the root of the ml-service folder
ARTIFACTS_DIR = os.path.join(os.path.dirname(__file__), "../../artifacts")

# Load artifacts into global memory
with open(os.path.join(ARTIFACTS_DIR, "preprocessor.pkl"), "rb") as f:
    preprocessor = pickle.load(f)

with open(os.path.join(ARTIFACTS_DIR, "xgboost_model.pkl"), "rb") as f:
    model = pickle.load(f)

with open(os.path.join(ARTIFACTS_DIR, "shap_explainer.pkl"), "rb") as f:
    explainer = pickle.load(f)

def predict_default(features: CreditCardFeatures) -> dict:
    raw_input = features.dict()
    
    # Convert features to string categories where required by OneHotEncoder in preprocessor
    mapped_input = {}
    mapped_input['DGN'] = f"DGN{int(raw_input['DGN'])}"
    mapped_input['PRE4'] = float(raw_input['PRE4'])
    mapped_input['PRE5'] = float(raw_input['PRE5'])
    mapped_input['PRE6'] = f"PRZ{int(raw_input['PRE6'])}"
    mapped_input['PRE7'] = 'T' if raw_input['PRE7'] else 'F'
    mapped_input['PRE8'] = 'T' if raw_input['PRE8'] else 'F'
    mapped_input['PRE9'] = 'T' if raw_input['PRE9'] else 'F'
    mapped_input['PRE10'] = 'T' if raw_input['PRE10'] else 'F'
    mapped_input['PRE11'] = 'T' if raw_input['PRE11'] else 'F'
    mapped_input['PRE14'] = f"OC1{int(raw_input['PRE14'])}"
    mapped_input['PRE17'] = 'T' if raw_input['PRE17'] else 'F'
    mapped_input['PRE19'] = 'T' if raw_input['PRE19'] else 'F'
    mapped_input['PRE25'] = 'T' if raw_input['PRE25'] else 'F'
    mapped_input['PRE30'] = 'T' if raw_input['PRE30'] else 'F'
    mapped_input['PRE32'] = 'T' if raw_input['PRE32'] else 'F'
    mapped_input['AGE'] = float(raw_input['AGE'])

    # 1. Convert mapped inputs to a Pandas DataFrame (1 row) and order columns
    cols = ['DGN', 'PRE4', 'PRE5', 'PRE6', 'PRE7', 'PRE8', 'PRE9', 'PRE10', 'PRE11', 'PRE14', 'PRE17', 'PRE19', 'PRE25', 'PRE30', 'PRE32', 'AGE']
    input_data = pd.DataFrame([mapped_input])[cols]
    
    # 2. Apply the exact same scaling/encoding used in training
    transformed_data = preprocessor.transform(input_data)
    
    # 3. Generate Predictions
    probability = model.predict_proba(transformed_data)[0][1] # Probability of Class 1 (Default)
    prediction = int(model.predict(transformed_data)[0])
    
    # 4. Generate SHAP values for THIS specific user
    shap_vals = explainer(transformed_data)
    
    # Map SHAP values back to feature names for the frontend
    feature_names = input_data.columns.tolist()
    shap_dict = {feature_names[i]: float(shap_vals.values[0][i]) for i in range(len(feature_names))}
    
    return {
        "risk_score": float(probability),
        "prediction": prediction,
        "shap_values": shap_dict
    }