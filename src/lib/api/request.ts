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

/**
 * One call to the app's backend. Every request goes through `/api` with
 * `authFetch`, so the platform session travels with it and credentials stay
 * server-side. A non-2xx answer throws `ApiError`: callers surface it, they
 * never swallow it.
 */
export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await authFetch(path, init);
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
