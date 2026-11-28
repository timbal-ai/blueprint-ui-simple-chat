/** SessionProvider + AuthGuard when a Timbal project is configured. */
export const isAuthEnabled = Boolean(import.meta.env.VITE_TIMBAL_PROJECT_ID);

/**
 * Mounts the catalogue (`/gallery`) and the example screens (`/examples/*`),
 * and lists them in the rail. Off unless `VITE_SHOWCASE=1` (`bun run dev:fake`
 * sets it), so a product never ships them and never shows them in a preview.
 */
export const isShowcaseEnabled = import.meta.env.VITE_SHOWCASE === "1";

/**
 * Where `PlaceMap` gets its map. A style is a MapLibre style JSON URL; a
 * provider that needs a key takes it as `{key}` in the URL, filled from
 * `VITE_MAP_API_KEY`, so a key never sits in the code. The defaults are
 * CARTO's keyless basemaps (free for light use; read CARTO's terms before a
 * commercial launch, or point these at your own provider).
 */
export const mapConfig = {
  lightStyleUrl: import.meta.env.VITE_MAP_STYLE_LIGHT || "https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json",
  darkStyleUrl: import.meta.env.VITE_MAP_STYLE_DARK || "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json",
  apiKey: import.meta.env.VITE_MAP_API_KEY || undefined,
} as const;

/**
 * The chat's voice call. On unless `VITE_VOICE=0`: the call button sits beside
 * the composer and the backend's `/api/workforce/:id/voice/session` route
 * answers it. Turn it off where the agent takes no calls.
 */
export const isVoiceEnabled = import.meta.env.VITE_VOICE !== "0";
