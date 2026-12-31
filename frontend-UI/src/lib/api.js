export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

export function formatApiError(err, fallback = "Request failed. Please try again.") {
  const msg = err?.message || "";
  if (
    msg === "Failed to fetch" ||
    msg.includes("NetworkError") ||
    msg.includes("Load failed")
  ) {
    const isLocal =
      typeof window !== "undefined" &&
      (window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1");

    return isLocal
      ? `Cannot reach the local backend server at ${API_BASE_URL}. Make sure FastAPI is running (uvicorn app.main:app --reload).`
      : `Cannot reach the backend API (${API_BASE_URL}). In Vercel, set VITE_API_URL to your deployed FastAPI server URL and redeploy.`;
  }
  return msg || fallback;
}
