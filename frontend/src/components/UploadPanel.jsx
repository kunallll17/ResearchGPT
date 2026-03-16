import { useState, useRef } from "react";
import { Upload, FileText, X, CheckCircle, AlertCircle, Loader } from "lucide-react";
import { uploadPDF } from "../api/client";

/**
 * UploadPanel – Handles PDF file selection, drag-and-drop, and upload.
 *
 * Props:
 *   onUploadSuccess(result) – called when upload completes successfully
 *   currentPaper – object with {filename, collection_name, num_chunks} or null
 *   onClear() – clear the current paper
 */
export default function UploadPanel({ onUploadSuccess, currentPaper, onClear }) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Only PDF files are supported.");
      return;
    }
    setError(null);
    setIsUploading(true);
    try {
      const result = await uploadPDF(file);
      onUploadSuccess(result);
    } catch (err) {
      setError(err.message ?? "Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  };

  const handleInputChange = (e) => {
    handleFile(e.target.files?.[0]);
  };

  return (
    <div className="upload-panel">
      <div className="upload-panel__header">
        <FileText size={18} className="text-violet-400" />
        <span className="upload-panel__title">Research Paper</span>
      </div>

      {currentPaper ? (
        /* ── Already uploaded state ─────────────────────────────────────── */
        <div className="upload-panel__success">
          <CheckCircle size={20} className="text-emerald-400 shrink-0" />
          <div className="upload-panel__success-info">
            <p className="upload-panel__filename">{currentPaper.filename}</p>
            <p className="upload-panel__chunks">{currentPaper.num_chunks} chunks indexed</p>
          </div>
          <button
            onClick={onClear}
            className="upload-panel__clear-btn"
            title="Remove paper"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        /* ── Drop zone ───────────────────────────────────────────────────── */
        <div
          className={`upload-panel__dropzone ${isDragging ? "upload-panel__dropzone--active" : ""} ${isUploading ? "upload-panel__dropzone--loading" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => !isUploading && fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf"
            className="hidden"
            onChange={handleInputChange}
          />

          {isUploading ? (
            <>
              <Loader size={32} className="upload-panel__icon animate-spin text-violet-400" />
              <p className="upload-panel__hint">Indexing your paper…</p>
            </>
          ) : (
            <>
              <Upload size={32} className="upload-panel__icon" />
              <p className="upload-panel__label">Drop PDF here</p>
              <p className="upload-panel__hint">or click to browse</p>
            </>
          )}
        </div>
      )}

      {error && (
        <div className="upload-panel__error">
          <AlertCircle size={14} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
