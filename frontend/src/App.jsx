import { useState, useCallback } from "react";
import { Cpu, Github, Zap } from "lucide-react";
import UploadPanel from "./components/UploadPanel";
import ChatWindow from "./components/ChatWindow";
import MessageInput from "./components/MessageInput";
import { queryPaper } from "./api/client";

/**
 * App – Root component for ResearchGPT.
 *
 * State:
 *   currentPaper – {collection_name, filename, num_chunks} | null
 *   messages     – [{id, role, content, sources?}]
 *   isLoading    – bool (awaiting backend response)
 */
export default function App() {
  const [currentPaper, setCurrentPaper] = useState(null);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  /* ── Paper management ─────────────────────────────────────────────────────── */
  const handleUploadSuccess = useCallback((result) => {
    setCurrentPaper(result);
    setMessages([
      {
        id: "welcome-" + Date.now(),
        role: "assistant",
        content: `✅ **${result.filename}** indexed successfully (${result.num_chunks} chunks). Ask me anything about this paper!`,
        sources: [],
      },
    ]);
  }, []);

  const handleClearPaper = useCallback(() => {
    setCurrentPaper(null);
    setMessages([]);
  }, []);

  /* ── Query handling ───────────────────────────────────────────────────────── */
  const handleSend = useCallback(
    async (question) => {
      if (!currentPaper) return;

      const userMsg = { id: "u-" + Date.now(), role: "user", content: question };
      setMessages((prev) => [...prev, userMsg]);
      setIsLoading(true);

      try {
        const result = await queryPaper(question, currentPaper.collection_name);
        const assistantMsg = {
          id: "a-" + Date.now(),
          role: "assistant",
          content: result.answer,
          sources: result.sources ?? [],
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } catch (err) {
        const errorMsg = {
          id: "e-" + Date.now(),
          role: "assistant",
          content: `❌ Error: ${err.message ?? "Something went wrong. Please try again."}`,
          sources: [],
        };
        setMessages((prev) => [...prev, errorMsg]);
      } finally {
        setIsLoading(false);
      }
    },
    [currentPaper]
  );

  return (
    <div className="app-layout">
      {/* ── Sidebar ──────────────────────────────────────────────────────────── */}
      <aside className="sidebar">
        {/* Logo */}
        <div className="sidebar__logo">
          <div className="sidebar__logo-icon">
            <Cpu size={22} className="text-white" />
          </div>
          <div>
            <h1 className="sidebar__title">ResearchGPT</h1>
            <p className="sidebar__subtitle">AI Paper Assistant</p>
          </div>
        </div>

        {/* Upload panel */}
        <UploadPanel
          onUploadSuccess={handleUploadSuccess}
          currentPaper={currentPaper}
          onClear={handleClearPaper}
        />

        {/* Info cards */}
        <div className="sidebar__info-cards">
          <div className="info-card">
            <Zap size={14} className="text-violet-400 shrink-0 mt-0.5" />
            <p>Powered by Google Gemini 1.5 Flash + ChromaDB</p>
          </div>
          <div className="info-card">
            <Github size={14} className="text-violet-400 shrink-0 mt-0.5" />
            <p>Answers grounded in your paper with page citations</p>
          </div>
        </div>

        {/* Suggested queries */}
        {currentPaper && (
          <div className="sidebar__suggestions">
            <p className="sidebar__suggestions-label">Try asking</p>
            {[
              "Explain the methodology",
              "What are the key contributions?",
              "What are the limitations?",
              "Summarize the results",
            ].map((q) => (
              <button
                key={q}
                className="sidebar__suggestion-btn"
                onClick={() => handleSend(q)}
                disabled={isLoading}
              >
                {q}
              </button>
            ))}
          </div>
        )}
      </aside>

      {/* ── Main chat area ────────────────────────────────────────────────────── */}
      <main className="main-area">
        {/* Top bar */}
        <header className="topbar">
          <div className="topbar__left">
            <div className={`topbar__status-dot ${currentPaper ? "topbar__status-dot--active" : "topbar__status-dot--idle"}`} />
            <span className="topbar__status-text">
              {currentPaper ? `Querying: ${currentPaper.filename}` : "No paper loaded"}
            </span>
          </div>
          <div className="topbar__model-badge">
            <Zap size={11} />
            gemini-1.5-flash
          </div>
        </header>

        {/* Messages */}
        <ChatWindow messages={messages} isLoading={isLoading} />

        {/* Input */}
        <MessageInput
          onSend={handleSend}
          isLoading={isLoading}
          disabled={!currentPaper}
        />
      </main>
    </div>
  );
}
