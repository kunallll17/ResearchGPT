/**
 * client.js – Fetch API wrappers for ResearchGPT backend.
 *
 * All API calls go through this module, making it easy to change
 * the base URL (e.g., for production) without touching component code.
 */

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

/**
 * Upload a PDF file to the backend for indexing.
 *
 * @param {File} file – The PDF File object from the input element.
 * @returns {Promise<{collection_name: string, filename: string, num_chunks: number, message: string}>}
 */
export async function uploadPDF(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${BASE_URL}/upload`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail ?? `Upload failed (${response.status})`);
  }

  return response.json();
}

/**
 * Ask a question about an indexed paper.
 *
 * @param {string} question – Natural-language question.
 * @param {string} collectionName – Collection returned by uploadPDF.
 * @returns {Promise<{answer: string, sources: Array}>}
 */
export async function queryPaper(question, collectionName) {
  const response = await fetch(`${BASE_URL}/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      question,
      collection_name: collectionName,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail ?? `Query failed (${response.status})`);
  }

  return response.json();
}

/**
 * Fetch the health status and list of indexed collections.
 *
 * @returns {Promise<{status: string, indexed_collections: string[]}>}
 */
export async function getHealth() {
  const response = await fetch(`${BASE_URL}/health`);
  if (!response.ok) throw new Error("Backend unreachable");
  return response.json();
}
