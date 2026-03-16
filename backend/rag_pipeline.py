"""
rag_pipeline.py — Orchestrates retrieval + generation.
"""
import logging
from typing import Any, Dict, List

import google.generativeai as genai
from langchain.schema import Document

from backend.config import GEMINI_API_KEY, GENERATION_MODEL
from backend.prompts import RAG_PROMPT_TEMPLATE
from backend.vector_store import vector_store_manager

# Configure Gemini SDK once at import time
genai.configure(api_key=GEMINI_API_KEY)

logger = logging.getLogger(__name__)


def _build_context(chunks: List[Document]) -> str:
    """Format retrieved chunks into a numbered context block with page refs."""
    parts: List[str] = []
    for i, doc in enumerate(chunks, start=1):
        page = doc.metadata.get("page", "?")
        source = doc.metadata.get("source", "unknown")
        parts.append(
            f"[Excerpt {i} | {source} | Page {page}]\n{doc.page_content}"
        )
    return "\n\n---\n\n".join(parts)


def _format_sources(chunks: List[Document]) -> List[Dict[str, Any]]:
    """Return a clean list of source dicts for the API response."""
    seen: set = set()
    sources: List[Dict[str, Any]] = []
    for doc in chunks:
        page = doc.metadata.get("page", "?")
        source = doc.metadata.get("source", "unknown")
        key = (source, page)
        if key not in seen:
            seen.add(key)
            sources.append(
                {
                    "source": source,
                    "page": page,
                    "snippet": doc.page_content[:200].replace("\n", " ") + "…",
                }
            )
    return sources


class RAGPipeline:
    """End-to-end RAG: retrieve relevant chunks, then generate a cited answer."""

    def __init__(self) -> None:
        self._model = genai.GenerativeModel(GENERATION_MODEL)

    def answer(self, query: str, collection_name: str) -> Dict[str, Any]:
        """
        Parameters
        ----------
        query           : The user's natural-language question.
        collection_name : ChromaDB collection to search.

        Returns
        -------
        dict with keys:
          - ``answer``  : generated answer string
          - ``sources`` : list of {source, page, snippet}
        """
        # 1. Retrieve top-5 relevant chunks
        chunks: List[Document] = vector_store_manager.similarity_search(
            query=query,
            collection_name=collection_name,
            k=5,
        )

        if not chunks:
            return {
                "answer": "No relevant content found in the indexed paper.",
                "sources": [],
            }

        # 2. Build prompt
        context = _build_context(chunks)
        prompt = RAG_PROMPT_TEMPLATE.format(context=context, question=query)

        # 3. Call Gemini
        logger.info("Calling Gemini (%s)…", GENERATION_MODEL)
        response = self._model.generate_content(prompt)
        answer_text: str = response.text.strip()

        # 4. Format sources
        sources = _format_sources(chunks)

        logger.info("Generated answer (%d chars)", len(answer_text))
        return {"answer": answer_text, "sources": sources}


# Module-level singleton
rag_pipeline = RAGPipeline()
