# ResearchGPT — AI-Powered Research Paper Assistant

[![Python](https://img.shields.io/badge/Python-3.10+-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-green.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-18.3+-61DAFB.svg)](https://reactjs.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> An intelligent RAG (Retrieval-Augmented Generation) system that enables natural language querying of research papers with accurate citations and page references.

## 🚀 Overview

ResearchGPT is a full-stack AI application that allows researchers, students, and professionals to interact with academic papers through conversational AI. Upload any PDF research paper and ask questions to get precise, cited answers grounded in the document content.

### Key Features

- **PDF Document Processing**: Automated text extraction and intelligent chunking with overlap for context preservation
- **Vector Embeddings**: Semantic search using Google Gemini embeddings (3072-dimensional vectors)
- **Persistent Vector Store**: ChromaDB with HNSW indexing for fast similarity search (cosine distance)
- **RAG Pipeline**: Retrieval-augmented generation with source attribution and page-level citations
- **Real-time Chat Interface**: Modern React UI with streaming responses and citation cards
- **RESTful API**: FastAPI backend with OpenAPI documentation and CORS support
- **Production-Ready**: Environment-based configuration, structured logging, and error handling

## 🛠️ Tech Stack

### Backend
- **FastAPI** — High-performance async Python web framework
- **LangChain** — Document processing and RAG orchestration
- **ChromaDB** — Vector database with persistent storage
- **Google Gemini API** — LLM for embeddings (`gemini-embedding-001`) and generation (`gemini-1.5-flash`)
- **PyPDF** — PDF parsing and text extraction
- **Pydantic** — Data validation and schema enforcement

### Frontend
- **React 18** — Component-based UI library
- **Vite** — Fast build tool and dev server
- **Tailwind CSS** — Utility-first styling with custom design system
- **Lucide React** — Modern icon library

### Infrastructure
- **Python 3.10+** with virtual environment
- **Node.js 18+** for frontend tooling
- **Git** for version control

## 📋 Prerequisites

- Python 3.10 or higher
- Node.js 18 or higher
- Google Gemini API key ([Get one here](https://aistudio.google.com/app/apikey))

## ⚙️ Installation

### 1. Clone the repository

```bash
git clone https://github.com/kunallll17/ResearchGPT.git
cd ResearchGPT
```

### 2. Backend Setup

```bash
# Create and activate virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY
```

### 3. Frontend Setup

```bash
cd frontend
npm install
```

## 🚀 Running the Application

### Start Backend (Terminal 1)

```bash
# From project root
cd researchgpt
python -m uvicorn backend.main:app --reload --port 8000
```

Backend will be available at `http://localhost:8000`  
API docs at `http://localhost:8000/docs`

### Start Frontend (Terminal 2)

```bash
cd frontend
npm run dev
```

Frontend will be available at `http://localhost:5173`

## 📖 Usage

1. Open `http://localhost:5173` in your browser
2. Upload a PDF research paper (drag-and-drop or click to browse)
3. Wait for indexing to complete (typically 5-15 seconds)
4. Ask questions about the paper in natural language
5. Receive answers with page-level citations and source excerpts

### Example Questions

- "What is the main contribution of this paper?"
- "Explain the methodology used in the experiments"
- "What datasets were used for evaluation?"
- "What are the limitations mentioned by the authors?"
- "Summarize the key findings"

## 🏗️ Architecture

### Data Flow

```
PDF Upload → PyPDFLoader → Text Chunking (800 chars, 150 overlap)
           → Gemini Embeddings → ChromaDB (persistent storage)

User Query → Query Embedding → ChromaDB Similarity Search (top-5)
           → Context Assembly → Gemini LLM → Cited Answer
```

### Project Structure

```
researchgpt/
├── backend/
│   ├── config.py           # Environment-based configuration
│   ├── main.py             # FastAPI app and routes
│   ├── vector_store.py     # ChromaDB wrapper with embedding
│   ├── pdf_loader.py       # PDF processing and chunking
│   ├── rag_pipeline.py     # RAG orchestration
│   └── prompts.py          # LLM prompt templates
├── frontend/
│   └── src/
│       ├── App.jsx         # Root component
│       ├── api/client.js   # Backend API client
│       └── components/     # React components
├── data/
│   ├── chroma_db/          # Vector database persistence
│   └── uploads/            # Uploaded PDF storage
└── requirements.txt        # Python dependencies
```

## 🔧 Configuration

Environment variables in `.env`:

| Variable | Description | Default |
|----------|-------------|---------|
| `GEMINI_API_KEY` | Google Gemini API key | *Required* |
| `GEMINI_MODEL` | Generation model name | `gemini-1.5-flash` |
| `GEMINI_EMBEDDING_MODEL` | Embedding model name | `models/gemini-embedding-001` |
| `CHROMA_PERSIST_DIR` | ChromaDB storage path | `./data/chroma_db` |
| `UPLOAD_DIR` | PDF upload directory | `./data/uploads` |

## 🎯 API Endpoints

### `POST /upload`
Upload and index a PDF research paper.

**Request**: `multipart/form-data` with `file` field  
**Response**: `{message, collection_name, num_chunks, filename}`

### `POST /query`
Query an indexed paper with natural language.

**Request**: `{question: string, collection_name: string}`  
**Response**: `{answer: string, sources: [{source, page, snippet}]}`

### `GET /health`
Health check endpoint.

**Response**: `{status: string, version: string}`

## 🧪 Technical Highlights

- **Semantic Search**: Cosine similarity on 3072-dimensional embeddings for high-precision retrieval
- **Context Window Management**: Recursive text splitting with overlap to preserve semantic boundaries
- **Citation Tracking**: Page-level source attribution with excerpt snippets
- **Async Processing**: Non-blocking PDF upload and processing
- **Type Safety**: Pydantic schemas for request/response validation
- **Error Handling**: Comprehensive exception handling with user-friendly error messages
- **Responsive Design**: Mobile-first UI with dark mode support

## 📊 Performance

- **Embedding Speed**: ~1-2 seconds per PDF page
- **Query Latency**: 500ms-2s (depends on context size)
- **Vector Dimensions**: 3072 (Gemini embeddings)
- **Chunk Size**: 800 characters with 150-character overlap
- **Retrieval**: Top-5 most relevant chunks per query

## 🔐 Security

- Environment-based secrets management
- CORS configuration for cross-origin requests
- File type validation (PDF only)
- API key protection (never exposed to frontend)
- Input sanitization and validation

## 🚧 Future Enhancements

- [ ] Multi-paper querying across collections
- [ ] Conversation history and context retention
- [ ] Advanced citation formatting (APA, MLA, Chicago)
- [ ] PDF annotation and highlighting
- [ ] Export answers as markdown/PDF
- [ ] User authentication and paper management
- [ ] Batch upload and processing
- [ ] Custom chunking strategies per document type

## 📝 License

MIT License - see [LICENSE](LICENSE) file for details

## 👤 Author

**Kunal**  
GitHub: [@kunallll17](https://github.com/kunallll17)

## 🙏 Acknowledgments

- Google Gemini API for embeddings and generation
- LangChain for RAG framework
- ChromaDB for vector storage
- FastAPI and React communities

---

**Built with ❤️ for researchers and knowledge workers**
