from pathlib import Path

from langchain_community.vectorstores import FAISS
from langchain_core.prompts import ChatPromptTemplate
from langchain_ollama import ChatOllama, OllamaEmbeddings

PROJECT_ROOT = Path(__file__).resolve().parents[2]
VECTOR_DIR = PROJECT_ROOT / "rag" / "vectorstore"

_embeddings = None
_vectorstore = None
_llm = None


def load_rag():
    global _embeddings, _vectorstore, _llm

    index_file = VECTOR_DIR / "index.faiss"

    if not index_file.exists():
        raise FileNotFoundError(
            f"FAISS index not found in {VECTOR_DIR}. Run Notebook 08 first."
        )

    _embeddings = OllamaEmbeddings(model="nomic-embed-text")

    _vectorstore = FAISS.load_local(
        str(VECTOR_DIR), _embeddings, allow_dangerous_deserialization=True
    )

    _llm = ChatOllama(model="llama3.2:1b", temperature=0.2)

    return _vectorstore, _llm


def ask_knowledge_base(question: str) -> dict:
    global _vectorstore, _llm

    if _vectorstore is None or _llm is None:
        load_rag()

    docs = _vectorstore.similarity_search(question, k=4)

    context_parts = []
    sources = []
    seen = set()

    for doc in docs:
        source = Path(str(doc.metadata.get("source", "Unknown"))).name

        page = doc.metadata.get("page")

        context_parts.append(f"Source: {source}; Page: {page}\n{doc.page_content}")

        source_key = (source, page)

        if source_key not in seen:
            seen.add(source_key)

            sources.append({"source": source, "page": page})

    context = "\n\n".join(context_parts)

    prompt = ChatPromptTemplate.from_messages(
        [
            (
                "system",
                "Answer using only the supplied reference context. "
                "If the context does not contain the answer, say that "
                "the available documents do not provide enough information. "
                "Do not invent food-safety rules. Mention the source names.",
            ),
            ("human", "Question: {question}\n\nReference context:\n{context}"),
        ]
    )

    # Correct order: Prompt first, then Ollama model
    response = (prompt | _llm).invoke({"question": question, "context": context})

    answer = response.content

    return {"answer": answer, "sources": sources}
