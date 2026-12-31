# Leftover Lens AI
### AI-Powered Food Waste Prediction & Intelligent Food Safety Assistant

**Developed by:** Khadija Mustafa  
**Academic Program:** BS Data Science  
**Project Domain:** Artificial Intelligence, Machine Learning & Data Science

---

## Project Overview

Leftover Lens AI is an intelligent, AI-powered system designed to predict cafeteria food waste and provide reliable food-safety information through a document-grounded AI assistant.

The project combines machine learning, data analytics, and Retrieval-Augmented Generation (RAG) to support better food management decisions, reduce unnecessary food waste, and make relevant food-safety knowledge more accessible.

The system uses historical cafeteria data to estimate food waste and an AI assistant that retrieves information from reference documents to generate context-aware responses.

## Key Features

- **Food Waste Prediction:** Predicts expected food waste using a trained machine learning regression model.
- **Data Analysis:** Explores cafeteria data through statistical analysis, visualizations, and feature relationships.
- **Intelligent Dashboard:** Provides an interactive interface for understanding predictions and analytical insights.
- **AI Food Safety Assistant:** Answers food-safety questions using retrieved reference documents.
- **RAG Integration:** Uses FAISS for vector-based document retrieval.
- **Local AI Models:** Integrates Ollama models for local language generation and text embeddings.
- **REST API:** Provides prediction and AI assistant functionality through FastAPI.

## Technologies Used

| Category | Technologies |
|---|---|
| Programming Language | Python |
| Data Analysis | Pandas, NumPy |
| Data Visualization | Matplotlib, Seaborn, Recharts |
| Machine Learning | Scikit-learn |
| Model Storage | Joblib |
| Backend | FastAPI, Uvicorn |
| Frontend | React, Vite |
| Generative AI | Ollama, Llama 3.2 1B |
| Embeddings | nomic-embed-text |
| Vector Database | FAISS |
| Development Tools | Jupyter Notebook, VS Code |
| Version Control | Git, GitHub |
| Containerization | Docker |

## Project Architecture

The project is organized into the following main components:

```text
Leftover-Lens-AI/
│
├── backend/
│   └── app/
│       └── FastAPI application
│
├── data/
│   ├── raw/
│   └── processed/
│
├── docs/
│
├── frontend/
│   └── React + Vite application
│
├── models/
│   ├── all_trained_models.joblib
│   ├── best_model.joblib
│   └── preprocessor.joblib
│
├── notebooks/
│   ├── 01_dataset_inspection.ipynb
│   ├── 02_data_cleaning.ipynb
│   ├── 03_exploratory_data_analysis.ipynb
│   ├── 04_feature_engineering.ipynb
│   ├── 05_model_training.ipynb
│   ├── 06_model_evaluation.ipynb
│   ├── 07_rag_knowledge_base.ipynb
│   └── 08_rag_vector_store_ollama.ipynb
│
├── rag/
│   ├── documents/
│   └── vectorstore/
│
├── .env.example
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── requirements.txt
└── README.md
```

## Machine Learning Workflow

The machine learning pipeline follows these stages:

1. Dataset inspection and understanding.
2. Data cleaning and missing-value handling.
3. Exploratory Data Analysis (EDA).
4. Feature engineering and preprocessing.
5. Training multiple regression models.
6. Evaluating model performance.
7. Saving trained models and preprocessing artifacts.
8. Using the selected model for food-waste predictions.

The prediction system uses the trained model and preprocessing pipeline stored in the `models/` directory.

## RAG-Based AI Assistant

The project includes a Retrieval-Augmented Generation (RAG) system for answering food-safety-related questions.

Its workflow includes:

1. Loading reference PDF documents.
2. Extracting and processing document text.
3. Splitting documents into manageable text chunks.
4. Generating embeddings using `nomic-embed-text`.
5. Storing embeddings in a FAISS vector database.
6. Retrieving relevant document content based on user queries.
7. Generating responses using the local Llama 3.2 1B model.

This approach helps ground AI responses in the available reference documents.

## Installation and Setup

### Prerequisites

- Python 3.11 or later.
- Node.js and npm.
- Ollama installed on the system.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/khadija12-ds/Leftover-Lens-AI.git
cd Leftover-Lens-AI
```

### 2. Install Python Dependencies

```bash
python -m pip install -r requirements.txt
```

### 3. Set Up Ollama Models

Install and run the required local AI models:

```bash
ollama pull llama3.2:1b
ollama pull nomic-embed-text
```

### 4. Run the FastAPI Backend

From the project root, execute:

```bash
python -m uvicorn backend.app.main:app --reload
```

Backend API:

`http://127.0.0.1:8000`

Interactive API documentation:

`http://127.0.0.1:8000/docs`

### 5. Run the React Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local frontend URL displayed in the terminal.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | API status |
| GET | `/health` | Backend health check |
| POST | `/api/predict` | Predict cafeteria food waste |
| POST | `/api/chat` | Retrieve document-based AI answers |

## Prediction Input Example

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

The input values should follow the feature formats and categories used by the trained model.

## Project Objectives

- Apply machine learning techniques to cafeteria food-waste prediction.
- Explore the relationship between cafeteria operations and food waste.
- Transform raw data into meaningful analytical insights.
- Develop an interactive platform for presenting predictions and visualizations.
- Integrate document-grounded generative AI for food-safety assistance.
- Explore practical applications of Data Science and Artificial Intelligence in sustainable food management.

## Author

**Khadija Mustafa**  
BS Data Science  
GitHub: [@khadija12-ds](https://github.com/khadija12-ds)

---

*Leftover Lens AI — Turning Data into Smarter Food Management Decisions.*
