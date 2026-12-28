import type { HouseConfig } from "@/house/config";

const env = import.meta.env;
const standIn = env.VITE_DATA === "stand-in";
const showcase = env.VITE_SHOWCASE === "1";

/**
 * The project's settings: what the house reads to speak, count, colour and
 * talk the way this product does. Every field is typed in `@/house/config`.
 */
export const config: HouseConfig = {
  name: env.VITE_APP_TITLE || "Blueprint UI",
  locale: "en",
  currency: "USD",
  timeZone: undefined,
  density: "compact",
  look: { accent: "#0990ff", nav: "rail", rail: "dark", corners: "soft" },
  copilot: {
    agent: null,
    name: "Assistant",
    welcome: "What can I help with?",
    toolLabels: {},
    refresh: ["/api"],
    transcribe: null,
  },
  map: {
    tiles: env.VITE_MAP_TILES || "https://tiles.openfreemap.org/planet",
    credit: "OpenFreeMap © OpenMapTiles · © OpenStreetMap",
    creditHref: "https://www.openstreetmap.org/copyright",
  },
  search: { path: null, kinds: [] },
  scope: null,
  live: null,
  data: standIn ? "stand-in" : "api",
  auth: !standIn && (env.PROD || Boolean(env.VITE_TIMBAL_PROJECT_ID)),
  showcase,
  // The stand-in has no agent to call; the showcase draws one (`src/gallery/voice-session.ts`).
  voice: (!standIn || showcase) && env.VITE_VOICE !== "0",
  attachments: env.VITE_ATTACHMENTS !== "0",
};
