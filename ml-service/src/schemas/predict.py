from pydantic import BaseModel, Field
from typing import Dict, List


class CreditCardFeatures(BaseModel):
    DGN: int = Field(3, description="Diagnosis (DGN)")
    PRE4: float = Field(2.5, description="Forced Vital Capacity (PRE4)")
    PRE5: float = Field(1.2, description="FEV1 (PRE5)")
    PRE6: int = Field(0, description="Performance status (PRE6)")
    PRE7: int = Field(0, description="Pain before surgery (PRE7)")
    PRE8: int = Field(0, description="Haemoptysis before surgery (PRE8)")
    PRE9: int = Field(0, description="Dyspnoea before surgery (PRE9)")
    PRE10: int = Field(1, description="Cough before surgery (PRE10)")
    PRE11: int = Field(0, description="Weakness before surgery (PRE11)")
    PRE14: int = Field(1, description="T size (PRE14)")
    PRE17: int = Field(0, description="Type 2 DM (PRE17)")
    PRE19: int = Field(0, description="MI up to 6 months (PRE19)")
    PRE25: int = Field(0, description="PAD (PRE25)")
    PRE30: int = Field(1, description="Smoking (PRE30)")
    PRE32: int = Field(0, description="Asthma (PRE32)")
    AGE: int = Field(60, description="Age at surgery (AGE)")

class PredictionResponse(BaseModel):
    risk_score: float = Field(..., description="Probability of default (0.0 to 1.0)")
    prediction: int = Field(..., description="0 = No Default, 1 = Default")
    shap_values: Dict[str, float] = Field(..., description="Feature impact scores for UI explanation")