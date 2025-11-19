const apiBase =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.API_BASE_URL ||
  "http://localhost:4000/api";

type Options = RequestInit & { token?: string };

async function parseResponse(response: Response, path: string, method: string) {
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    const message = payload.message || response.statusText;
    console.warn("API responded with error", { path, method, status: response.status, message });
    throw new Error(message);
  }
  if (response.status === 204) return null;
  return response.json();
}

export async function apiRequest(path: string, options: Options = {}) {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };
  if (options.token) {
    (headers as Record<string, string>).Authorization = `Bearer ${options.token}`;
  }
  const method = options.method || "GET";
  console.log("API request", { path, method });
  try {
    const response = await fetch(`${apiBase}${path}`, {
      ...options,
      headers,
      cache: "no-store",
      credentials: "include",
    });
    console.log("API response", { path, method, status: response.status });
    return parseResponse(response, path, method);
  } catch (error) {
    console.error("API request failed", { path, method, error });
    throw error instanceof Error ? error : new Error("Network request failed");
  }
}

