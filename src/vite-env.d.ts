/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** App name: the browser tab and the rail's header. */
  readonly VITE_APP_TITLE?: string;
  /** Dev server port (vite.config.ts). */
  readonly VITE_APP_PORT?: string;
  /** Proxy target for /api in dev (vite.config.ts). */
  readonly VITE_API_PROXY_TARGET?: string;
  /** Timbal project id. Enables auth when set. */
  readonly VITE_TIMBAL_PROJECT_ID?: string;
  /** "0" removes the voice call from the chat. */
  readonly VITE_VOICE?: string;
  /** "0" removes file attachments from the copilot's composer. */
  readonly VITE_ATTACHMENTS?: string;
  /** "1" mounts the gallery at `/gallery`. */
  readonly VITE_SHOWCASE?: string;
  /** "stand-in" answers `/api` in the browser from `src/domain/stand-in` (`bun run dev:ui`). */
  readonly VITE_DATA?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
