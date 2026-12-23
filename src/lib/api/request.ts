import { authFetch } from "@timbal-ai/timbal-react";

/** A response the API answered with an error status. `status` picks the copy; `message` is the server's own. */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function errorMessage(response: Response) {
  const text = await response.text().catch(() => "");
  if (!text) return response.statusText || `Request failed (${response.status})`;
  try {
    const body: unknown = JSON.parse(text);
    if (body && typeof body === "object") {
      const { message, error, detail } = body as Record<string, unknown>;
      const found = [message, error, detail].find((value) => typeof value === "string" && value);
      if (typeof found === "string") return found;
    }
  } catch {
    // Not JSON: the text itself is the message.
  }
  return text.slice(0, 300);
}

/** Whether an address is this origin's `/api/`: the only place the session's credentials may go. */
export function isApiPath(address: string): boolean {
  try {
    const url = new URL(address, window.location.origin);
    return url.origin === window.location.origin && (url.pathname === "/api" || url.pathname.startsWith("/api/"));
  } catch {
    return false;
  }
}

/**
 * The one way the app's code reaches the backend: `authFetch` (the platform
 * session travels with it), and only to this origin's `/api/`. Any other
 * address throws before a request leaves, so a path built from data can never
 * carry the person's token to another host.
 */
export const apiFetch: typeof authFetch = (url, init) => {
  if (!isApiPath(url)) return Promise.reject(new Error(`Not an API path: ${url.slice(0, 120)}`));
  return authFetch(url, init);
};

/**
 * One call to the app's backend. Every request goes through `/api` with
 * `apiFetch`, so the platform session travels with it and credentials stay
 * server-side. A non-2xx answer throws `ApiError`: callers surface it, they
 * never swallow it.
 */
export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await apiFetch(path, init);
  if (!response.ok) throw new ApiError(response.status, await errorMessage(response));
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

/** `apiRequest` with a JSON body. */
export function apiSend<T>(path: string, method: "POST" | "PUT" | "PATCH" | "DELETE", body?: unknown, signal?: AbortSignal) {
  return apiRequest<T>(path, {
    method,
    signal,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}
