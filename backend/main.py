"""
main.py — FastAPI application for ResearchGPT.
"""
import logging
import os
import uuid
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from backend.config import APP_VERSION, UPLOAD_DIR
from backend.pdf_loader import load_and_chunk_pdf
from backend.rag_pipeline import rag_pipeline
from backend.vector_store import vector_store_manager

# ── Logging ───────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)

# ── App ───────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="ResearchGPT API",
    description="RAG system for research papers powered by Gemini",
    version=APP_VERSION,
)

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",   # Vite dev server
        "http://127.0.0.1:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Schemas ───────────────────────────────────────────────────────────────────

class QueryRequest(BaseModel):
    question: str
    collection_name: str


class QueryResponse(BaseModel):
    answer: str
    sources: list


class UploadResponse(BaseModel):
    message: str
    collection_name: str
    num_chunks: int
    filename: str


class HealthResponse(BaseModel):
    status: str
    version: str


# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/health", response_model=HealthResponse, tags=["Meta"])
def health_check() -> HealthResponse:
    """Simple liveness probe."""
    return HealthResponse(status="ok", version=APP_VERSION)


@app.post("/upload", response_model=UploadResponse, tags=["Ingestion"])
async def upload_pdf(file: UploadFile = File(...)) -> UploadResponse:
    """
    Accept a PDF upload, chunk it, embed with Gemini, and persist to ChromaDB.

    Returns the ``collection_name`` that must be passed to ``/query``.
    """
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted.")

    # Save uploaded file
    safe_stem = Path(file.filename).stem.replace(" ", "_")
    unique_name = f"{safe_stem}_{uuid.uuid4().hex[:8]}"
    save_path = Path(UPLOAD_DIR) / f"{unique_name}.pdf"

    logger.info("Saving uploaded file to '%s'", save_path)
    content = await file.read()
    save_path.write_bytes(content)

    # Load & chunk
    try:
        chunks = load_and_chunk_pdf(str(save_path))
    except Exception as exc:
        logger.exception("PDF loading failed")
        raise HTTPException(status_code=500, detail=f"PDF processing error: {exc}")

    if not chunks:
        raise HTTPException(
            status_code=422, detail="Could not extract any text from the PDF."
        )

    # Index into ChromaDB
    collection_name = unique_name  # one collection per upload
    try:
        vector_store_manager.add_documents(chunks, collection_name)
    except Exception as exc:
        logger.exception("Vector store indexing failed")
        raise HTTPException(status_code=500, detail=f"Indexing error: {exc}")

    logger.info(
        "Indexed '%s' as collection '%s' (%d chunks)",
        file.filename,
        collection_name,
        len(chunks),
    )
    return UploadResponse(
        message="PDF indexed successfully",
        collection_name=collection_name,
        num_chunks=len(chunks),
        filename=file.filename,
    )


@app.post("/query", response_model=QueryResponse, tags=["Query"])
def query_paper(body: QueryRequest) -> QueryResponse:
    """
    Answer a question grounded in an uploaded paper.

    Requires the ``collection_name`` returned by ``/upload``.
    """
    if not body.question.strip():
        raise HTTPException(status_code=400, detail="Question must not be empty.")

    if not vector_store_manager.collection_exists(body.collection_name):
        raise HTTPException(
            status_code=404,
            detail=f"Collection '{body.collection_name}' not found. "
                   "Please upload the PDF first.",
        )

    try:
        result = rag_pipeline.answer(
            query=body.question,
            collection_name=body.collection_name,
        )
    except Exception as exc:
        logger.exception("RAG pipeline error")
        raise HTTPException(status_code=500, detail=f"Pipeline error: {exc}")

    return QueryResponse(answer=result["answer"], sources=result["sources"])
