"""
vector_store.py — ChromaDB wrapper using Google Generative AI Embeddings.
"""
import logging
from typing import List, Optional

import chromadb
from chromadb.config import Settings
from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain.schema import Document

from backend.config import GEMINI_API_KEY, CHROMA_PERSIST_DIR, EMBEDDING_MODEL

logger = logging.getLogger(__name__)


class VectorStoreManager:
    """
    Manages a persistent ChromaDB client and exposes simple
    add / search operations per collection (one collection ≈ one paper).
    """

    def __init__(self) -> None:
        self._embedder = GoogleGenerativeAIEmbeddings(
            model=EMBEDDING_MODEL,
            google_api_key=GEMINI_API_KEY,
        )
        self._client = chromadb.PersistentClient(
            path=CHROMA_PERSIST_DIR,
            settings=Settings(anonymized_telemetry=False),
        )
        logger.info("ChromaDB initialised at '%s'", CHROMA_PERSIST_DIR)

    # ── Public API ────────────────────────────────────────────────────────────

    def add_documents(
        self,
        docs: List[Document],
        collection_name: str,
    ) -> None:
        """Embed *docs* and upsert them into *collection_name*."""
        collection = self._client.get_or_create_collection(
            name=collection_name,
            metadata={"hnsw:space": "cosine"},
        )

        texts = [d.page_content for d in docs]
        metadatas = [d.metadata for d in docs]
        ids = [f"{collection_name}_{i}" for i in range(len(docs))]

        logger.info(
            "Embedding %d chunks into collection '%s'…", len(texts), collection_name
        )
        embeddings: List[List[float]] = self._embedder.embed_documents(texts)

        collection.upsert(
            ids=ids,
            documents=texts,
            metadatas=metadatas,
            embeddings=embeddings,
        )
        logger.info("Upserted %d chunks into '%s'", len(texts), collection_name)

    def similarity_search(
        self,
        query: str,
        collection_name: str,
        k: int = 5,
    ) -> List[Document]:
        """Return the top-*k* chunks most similar to *query*."""
        collection = self._client.get_collection(name=collection_name)
        query_embedding: List[float] = self._embedder.embed_query(query)

        results = collection.query(
            query_embeddings=[query_embedding],
            n_results=min(k, collection.count()),
            include=["documents", "metadatas", "distances"],
        )

        docs: List[Document] = []
        for text, meta in zip(
            results["documents"][0], results["metadatas"][0]
        ):
            docs.append(Document(page_content=text, metadata=meta))

        logger.info(
            "Retrieved %d chunk(s) for query in '%s'", len(docs), collection_name
        )
        return docs

    def collection_exists(self, collection_name: str) -> bool:
        """Return True if *collection_name* already exists in ChromaDB."""
        existing = [c.name for c in self._client.list_collections()]
        return collection_name in existing


# Module-level singleton used by FastAPI routes
vector_store_manager = VectorStoreManager()
