from pathlib import Path
from datetime import datetime
import joblib
import pandas as pd

PROJECT_ROOT = Path(__file__).resolve().parents[2]
MODEL_PATH = PROJECT_ROOT / "models" / "best_model.joblib"
PREPROCESSOR_PATH = PROJECT_ROOT / "models" / "preprocessor.joblib"

_model = None
_preprocessor = None

def load_ml_artifacts():
    global _model, _preprocessor
    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Model file not found: {MODEL_PATH}")
    if not PREPROCESSOR_PATH.exists():
        raise FileNotFoundError(f"Preprocessor file not found: {PREPROCESSOR_PATH}")
    _model = joblib.load(MODEL_PATH)
    _preprocessor = joblib.load(PREPROCESSOR_PATH)
    return _model, _preprocessor

def predict_food_waste(payload: dict) -> float:
    global _model, _preprocessor
    if _model is None or _preprocessor is None:
        load_ml_artifacts()

    row = dict(payload)
    date_value = row.pop("date", None)
    if date_value:
        dt = pd.to_datetime(date_value, errors="coerce")
        if pd.isna(dt):
            raise ValueError("The date value is invalid. Use YYYY-MM-DD.")
        row["date_year"] = int(dt.year)
        row["date_month"] = int(dt.month)
        row["date_day"] = int(dt.day)
        row["date_dayofweek"] = int(dt.dayofweek)

    expected = list(_preprocessor.feature_names_in_)
    missing = [name for name in expected if name not in row]
    if missing:
        raise ValueError("Missing required input fields: " + ", ".join(missing))

    frame = pd.DataFrame([{name: row[name] for name in expected}], columns=expected)
    transformed = _preprocessor.transform(frame)
    prediction = float(_model.predict(transformed)[0])
    return round(max(0.0, prediction), 2)
