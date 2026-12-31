# Leftover Lens AI

AI-based food-waste prediction and a document-grounded food-safety assistant.

## Current project structure

- `notebooks/`: dataset inspection, cleaning, EDA, feature engineering, model training/evaluation, and RAG preparation.
- `models/`: trained regression model and preprocessing pipeline.
- `data/`: raw and processed datasets.
- `rag/documents/`: reference PDF documents.
- `rag/vectorstore/`: locally built FAISS index.
- `backend/app/`: FastAPI prediction and RAG endpoints.
- `frontend/`: React + Vite application (add the existing frontend source here).

## Requirements

- Python 3.11+ recommended for the current ML/RAG package ecosystem.
- Ollama installed and running locally.
- Ollama models:
  - `llama3.2:1b`
  - `nomic-embed-text`

Install Python dependencies:

```bash
python -m pip install -r requirements.txt
```

Pull the Ollama models if needed:

```bash
ollama pull llama3.2:1b
ollama pull nomic-embed-text
```

## Run the backend

Run these commands from the project root:

```bash
python -m uvicorn backend.app.main:app --reload
```

Open the API documentation at `http://127.0.0.1:8000/docs`.

## API endpoints

- `GET /` — API status.
- `GET /health` — health check.
- `POST /api/predict` — predict food waste in kg.
- `POST /api/chat` — answer using retrieved reference documents and return source details.

## Prediction request example

```json
{
  "date": "2023-12-15",
  "meals_served": 450,
  "kitchen_staff": 8,
  "temperature_C": 25,
  "humidity_percent": 55,
  "day_of_week": 4,
  "special_event": 0,
  "past_waste_kg": 40,
  "staff_experience": "Intermediate",
  "waste_category": "Vegetables"
}
```

Use values appropriate to the actual dataset categories. The example values are illustrative.

## Important

The API code uses the model and preprocessor saved by Notebook 04 and Notebook 05. Keep both files in `models/`. The RAG endpoint uses the FAISS index saved by Notebook 08 and the two local Ollama models above.

The uploaded project archive did not contain the React frontend source files. Add the existing React + Vite frontend to `frontend/` before frontend integration and final end-to-end testing.
