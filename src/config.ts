/** SessionProvider + AuthGuard when a Timbal project is configured. */
export const isAuthEnabled = Boolean(import.meta.env.VITE_TIMBAL_PROJECT_ID);

/**
 * Mounts the catalogue (`/gallery`) and the example screens (`/examples/*`),
 * and lists them in the rail. Off unless `VITE_SHOWCASE=1` (`bun run dev:fake`
 * sets it), so a product never ships them and never shows them in a preview.
 */
export const isShowcaseEnabled = import.meta.env.VITE_SHOWCASE === "1";

/**
 * The MapLibre style `PlaceMap` draws (a style JSON URL, with its key in the
 * URL if the provider needs one). No style, no tiles: the block says so
 * instead of loading someone else's map on a key that is not yours.
 */
export const mapStyleUrl: string | undefined = import.meta.env.VITE_MAP_STYLE_URL || undefined;
