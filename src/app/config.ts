import type { HouseConfig } from "@/house/config";

const env = import.meta.env;
const standIn = env.VITE_DATA === "stand-in";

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
  rail: "dark",
  copilot: {
    agent: null,
    name: "Assistant",
    welcome: "What can I help with?",
    suggestions: [],
    toolLabels: {},
    refresh: ["/api"],
    transcribe: null,
  },
  search: { path: null, kinds: [] },
  scope: null,
  live: null,
  data: standIn ? "stand-in" : "api",
  auth: !standIn && (env.PROD || Boolean(env.VITE_TIMBAL_PROJECT_ID)),
  showcase: env.VITE_SHOWCASE === "1",
  voice: !standIn && env.VITE_VOICE !== "0",
  attachments: env.VITE_ATTACHMENTS !== "0",
};
