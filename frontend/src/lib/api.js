const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "/api";
export const ACCESS_TOKEN_KEY = "ministry-hub.accessToken";

export async function api(path, options = {}) {
  const token = typeof window !== "undefined" ? localStorage.getItem(ACCESS_TOKEN_KEY) : null;
  const headers = { ...options.headers, ...(token ? { Authorization: `Bearer ${token}` } : {}) };
  const response = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (!response.ok) {
    const responseText = await response.text().catch(() => "");
    let body = null;
    try {
      body = responseText ? JSON.parse(responseText) : null;
    } catch {
      // Development proxies and hosting providers can return an HTML error
      // document while the API process is restarting. Do not expose it as the
      // user-facing error message.
    }

    const fallbackMessage = response.status >= 500
      ? "The server could not complete this request. Please try again in a moment."
      : `Request failed with status ${response.status}.`;
    const error = new Error(body?.message ?? fallbackMessage);
    error.status = response.status;
    error.details = body?.errors;
    throw error;
  }

  if (response.status === 204) return null;
  return response.json();
}

function withJsonBody(method) {
  return (path, body) => api(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

api.post = withJsonBody("POST");
api.patch = withJsonBody("PATCH");
api.put = withJsonBody("PUT");
api.delete = (path) => api(path, { method: "DELETE" });
