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
  /** Heading on the chat's welcome screen. */
  readonly VITE_WELCOME_HEADING?: string;
  /** Line under that heading. */
  readonly VITE_WELCOME_SUBHEADING?: string;
  /** MapLibre style JSON URL for `PlaceMap`. */
  readonly VITE_MAP_STYLE_URL?: string;
  /** "1" mounts the catalogue and the examples. */
  readonly VITE_SHOWCASE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
