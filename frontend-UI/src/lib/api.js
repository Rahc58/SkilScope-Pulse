export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

const hasConfiguredEnvUrl = Boolean((import.meta.env.VITE_API_URL || "").trim());

export async function wakeBackend() {
  try {
    await fetch(`${API_BASE_URL}/health`, { method: "GET" });
  } catch {
    // Silent best-effort pre-warm for sleeping free-tier hosts
  }
}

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

    if (isLocal) {
      return `Cannot reach the local backend server at ${API_BASE_URL}. Make sure FastAPI is running (uvicorn app.main:app --reload).`;
    }

    if (hasConfiguredEnvUrl) {
      const origin = typeof window !== "undefined" ? window.location.origin : "this site";
      return `Cannot reach the backend server (${API_BASE_URL}). If Render just woke from sleep, wait 30–50 seconds and try again. Also confirm Render's FRONTEND_ORIGIN includes ${origin}.`;
    }

    return `Cannot reach the backend API (${API_BASE_URL}). In Vercel, set VITE_API_URL to your deployed FastAPI server URL and redeploy.`;
  }
  return msg || fallback;
}
