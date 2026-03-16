"""
pdf_loader.py — Load a PDF file and split it into chunks.
"""
import logging
from pathlib import Path
from typing import List

from langchain_community.document_loaders import PyPDFLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.schema import Document

from backend.config import CHUNK_SIZE, CHUNK_OVERLAP

logger = logging.getLogger(__name__)


def load_and_chunk_pdf(filepath: str) -> List[Document]:
    """
    Load a PDF from *filepath* and split it into overlapping text chunks.

    Returns
    -------
    List[Document]
        Each Document has:
        - ``page_content`` – the chunk text
        - ``metadata``     – ``{"source": <filename>, "page": <int>}``
    """
    path = Path(filepath)
    if not path.exists():
        raise FileNotFoundError(f"PDF not found: {filepath}")

    logger.info("Loading PDF: %s", path.name)
    loader = PyPDFLoader(str(path))
    pages: List[Document] = loader.load()
    logger.info("Loaded %d page(s) from '%s'", len(pages), path.name)

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP,
        separators=["\n\n", "\n", " ", ""],
    )
    chunks: List[Document] = splitter.split_documents(pages)

    # Normalise metadata keys
    for chunk in chunks:
        chunk.metadata["source"] = path.name
        # PyPDFLoader sets "page" (0-indexed); make it 1-indexed for display
        if "page" in chunk.metadata:
            chunk.metadata["page"] = chunk.metadata["page"] + 1

    logger.info("Created %d chunk(s) from '%s'", len(chunks), path.name)
    return chunks
