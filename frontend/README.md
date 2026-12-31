# Leftover Lens AI — React Frontend

React + Vite dashboard for food-waste analytics, prediction, dataset exploration, model metrics, and the local RAG assistant.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:5173

The frontend expects the FastAPI backend at `http://127.0.0.1:8000`. To change it, create `.env` from `.env.example` and set `VITE_API_BASE_URL`.

## Pages

- Overview: dataset KPIs and analytics charts.
- Analytics: waste trend, category averages, and meals-vs-waste scatter plot.
- Prediction: calls `POST /api/predict`.
- AI Assistant: calls `POST /api/chat` and displays returned source references.
- Dataset Explorer: describes the cleaned training dataset fields.
- Model Performance: displays saved evaluation metrics.

Dashboard data is generated from the project's processed training CSV and saved evaluation CSV. Prediction and chat require the backend and local Ollama services.
