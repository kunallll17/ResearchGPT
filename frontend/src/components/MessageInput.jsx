import { useState, useRef, useEffect } from "react";
import { Send, Mic } from "lucide-react";

/**
 * MessageInput – Question input bar with send button.
 *
 * Props:
 *   onSend(text) – called with the trimmed question string
 *   isLoading – bool (disables input while answer is being generated)
 *   disabled – bool (true when no paper is indexed yet)
 */
export default function MessageInput({ onSend, isLoading, disabled }) {
  const [value, setValue] = useState("");
  const textareaRef = useRef(null);

  // Auto-resize textarea as user types
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (!trimmed || isLoading || disabled) return;
    onSend(trimmed);
    setValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const placeholder = disabled
    ? "Upload a PDF first to start asking questions…"
    : isLoading
    ? "Generating answer…"
    : "Ask a question about your paper… (Enter to send)";

  return (
    <div className="message-input">
      <div className={`message-input__container ${disabled ? "message-input__container--disabled" : ""}`}>
        <textarea
          ref={textareaRef}
          id="question-input"
          rows={1}
          className="message-input__textarea"
          placeholder={placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled || isLoading}
        />
        <button
          id="send-btn"
          onClick={handleSubmit}
          disabled={!value.trim() || isLoading || disabled}
          className="message-input__send-btn"
          title="Send question"
        >
          <Send size={18} />
        </button>
      </div>
      <p className="message-input__hint">
        Shift + Enter for new line · Answers are grounded in your paper
      </p>
    </div>
  );
}
