from contextlib import asynccontextmanager
from typing import Any
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from .ml import load_ml_artifacts, predict_food_waste
from .rag import load_rag, ask_knowledge_base

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load ML artifacts at startup. RAG is loaded on first assistant request
    # so the API can still start if Ollama is temporarily unavailable.
    try:
        load_ml_artifacts()
        app.state.ml_ready = True
    except Exception as exc:
        app.state.ml_ready = False
        app.state.ml_error = str(exc)
    yield

app = FastAPI(
    title="Leftover Lens AI API",
    description="Food-waste prediction and document-grounded RAG assistant.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PredictionRequest(BaseModel):
    date: str = Field(..., examples=["2023-12-15"])
    meals_served: float
    kitchen_staff: float
    temperature_C: float
    humidity_percent: float
    day_of_week: int
    special_event: int
    past_waste_kg: float
    staff_experience: str
    waste_category: str

class ChatRequest(BaseModel):
    question: str = Field(..., min_length=3, max_length=2000)

@app.get("/")
def root():
    return {"message": "Leftover Lens AI API is running"}

@app.get("/health")
def health():
    return {"status": "ok", "service": "Leftover Lens AI API"}

@app.post("/api/predict")
def predict(request: PredictionRequest):
    try:
        value = predict_food_waste(request.model_dump())
        return {"predicted_food_waste_kg": value, "unit": "kg"}
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))

@app.post("/api/chat")
def chat(request: ChatRequest):
    try:
        return ask_knowledge_base(request.question)
    except Exception as exc:
        raise HTTPException(
            status_code=503,
            detail=("RAG assistant is not ready. Check that Ollama is running and "
                    "models nomic-embed-text and llama3.2:1b are available. "
                    f"Details: {exc}")
        )
