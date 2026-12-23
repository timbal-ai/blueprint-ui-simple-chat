import { config } from "@/app/config";
import { useApiQuery } from "@/lib/api/use-api-query";

/** What the copilot can offer in its composer, read from what the project's API says it serves. */
export interface CopilotCapabilities {
  /** The composer takes files: the API has `POST /files/upload`, which the runtime's upload adapter calls, and `config.attachments` is on. */
  files: boolean;
  /** The mic starts a call: the API has `POST /workforce/:id/voice/session`, and `config.voice` is on. */
  voice: boolean;
  /** The composer takes dictation: `config.copilot.transcribe` is set. */
  dictation: boolean;
  /**
   * The chats view can list earlier conversations: the API has `GET /runs`.
   * Null while the document is on its way; true when it cannot be read, so the
   * view tries and says what it gets.
   */
  history: boolean | null;
}

interface ApiSpec {
  paths?: Record<string, Record<string, unknown>>;
}

/**
 * The API describes itself (`GET /api/api-spec/json`, the OpenAPI document of
 * its swagger plugin), so the composer asks it instead of guessing: the
 * attach button shows only where `POST /files/upload` exists, the call only
 * where `POST /workforce/{id}/voice/session` does. Probing either route would
 * be a write.
 *
 * While the document is on its way nothing is offered. An API without the
 * swagger route leaves files off and the call to `config.voice`. Whether an
 * agent has a voice, and whether the host mints calls at all, shows only when
 * a call is made: the voice bar says so then.
 */
export function useCopilotCapabilities(): CopilotCapabilities {
  const spec = useApiQuery<ApiSpec>("/api/api-spec/json");
  const paths = spec.data?.paths;
  const dictation = Boolean(config.copilot?.transcribe);
  if (paths) {
    return {
      files: config.attachments && Boolean(paths["/files/upload"]?.post),
      voice: config.voice && Boolean(paths["/workforce/{id}/voice/session"]?.post),
      dictation,
      history: Boolean((paths["/runs"] ?? paths["/runs/"])?.get),
    };
  }
  return { files: false, voice: spec.error ? config.voice : false, dictation, history: spec.error ? true : null };
}
