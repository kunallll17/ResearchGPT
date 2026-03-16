import { useEffect, useRef } from "react";
import { Bot, User, BookOpen, ChevronDown } from "lucide-react";

/**
 * ChatWindow – Scrollable list of chat messages with citation support.
 *
 * Props:
 *   messages – Array of {id, role: "user"|"assistant", content, sources?}
 *   isLoading – bool (shows typing indicator while answer streams in)
 */
export default function ChatWindow({ messages, isLoading }) {
  const bottomRef = useRef(null);

  // Auto-scroll to the latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  return (
    <div className="chat-window" id="chat-window">
      {messages.length === 0 ? (
        <EmptyState />
      ) : (
        messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))
      )}

      {isLoading && <TypingIndicator />}

      <div ref={bottomRef} />
    </div>
  );
}

/* ── Empty state ────────────────────────────────────────────────────────────── */
function EmptyState() {
  const suggestions = [
    "Explain the methodology of this paper",
    "What are the key contributions?",
    "What are the limitations mentioned?",
    "Summarize the experimental results",
    "What datasets were used for evaluation?",
  ];

  return (
    <div className="empty-state">
      <div className="empty-state__icon-wrap">
        <BookOpen size={40} className="text-violet-400" />
      </div>
      <h2 className="empty-state__title">Ask anything about your paper</h2>
      <p className="empty-state__subtitle">
        Upload a PDF and ask a question to get started.
      </p>
      <div className="empty-state__suggestions">
        {suggestions.map((s) => (
          <div key={s} className="empty-state__chip">{s}</div>
        ))}
      </div>
    </div>
  );
}

/* ── Individual message bubble ─────────────────────────────────────────────── */
function MessageBubble({ message }) {
  const isUser = message.role === "user";

  return (
    <div className={`message ${isUser ? "message--user" : "message--assistant"}`}>
      {/* Avatar */}
      <div className={`message__avatar ${isUser ? "message__avatar--user" : "message__avatar--assistant"}`}>
        {isUser ? <User size={16} /> : <Bot size={16} />}
      </div>

      {/* Content */}
      <div className="message__body">
        <div className={`message__bubble ${isUser ? "message__bubble--user" : "message__bubble--assistant"}`}>
          <p className="message__text">{message.content}</p>
        </div>

        {/* Citation sources */}
        {message.sources && message.sources.length > 0 && (
          <SourceCitations sources={message.sources} />
        )}
      </div>
    </div>
  );
}

/* ── Citation accordion ────────────────────────────────────────────────────── */
function SourceCitations({ sources }) {
  return (
    <details className="citations">
      <summary className="citations__toggle">
        <BookOpen size={12} />
        <span>{sources.length} source{sources.length !== 1 ? "s" : ""} cited</span>
        <ChevronDown size={12} className="citations__chevron" />
      </summary>
      <div className="citations__list">
        {sources.map((src, i) => (
          <div key={i} className="citation-card">
            <div className="citation-card__header">
              <span className="citation-card__badge">Page {src.page}</span>
            </div>
            <p className="citation-card__source">{src.source}</p>
            <p className="citation-card__excerpt">{src.snippet}</p>
          </div>
        ))}
      </div>
    </details>
  );
}

/* ── Typing indicator ───────────────────────────────────────────────────────── */
function TypingIndicator() {
  return (
    <div className="message message--assistant">
      <div className="message__avatar message__avatar--assistant">
        <Bot size={16} />
      </div>
      <div className="message__body">
        <div className="message__bubble message__bubble--assistant">
          <div className="typing-indicator">
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>
    </div>
  );
}
