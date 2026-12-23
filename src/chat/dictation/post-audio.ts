import type { Transcribe } from "@/house/config";
import { apiFetch } from "@/lib/api/request";

/**
 * Dictation through the project's API: `POST <url>` with the recording as a
 * multipart `file`, answered with `{ text }`. The route calls the SDK's
 * `transcribeAudio` (`@timbal-ai/timbal-sdk` 0.22 and later) on the server,
 * where the credential is, so no key reaches the browser. Set it once in
 * `src/app/config.ts`: `copilot.transcribe: postAudio("/api/transcriptions")`.
 */
export function postAudio(url: string): Transcribe {
  return async (audio, signal) => {
    const body = new FormData();
    body.append("file", audio, `dictation.${audio.type.includes("ogg") ? "ogg" : audio.type.includes("mp4") ? "m4a" : "webm"}`);
    const response = await apiFetch(url, { method: "POST", body, signal });
    if (!response.ok) throw new Error(`${url} answered ${response.status}`);
    const { text } = (await response.json()) as { text?: unknown };
    return typeof text === "string" ? text.trim() : "";
  };
}
