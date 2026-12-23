import type { StandInRoute } from "@/house/stand-in/stand-in";

import { AGENT_ROUTES } from "./agent";
import { SETTINGS_ROUTES } from "./settings";

/**
 * What the app reads and writes when it runs with no API (`bun run dev:ui`):
 * every `/api` route a screen uses, answered in the browser. A new screen adds
 * its data here, typed by the same types its page reads (`collection(path, rows)`
 * for a list with its writes), and its code does not change when the real API
 * arrives.
 */
export const STAND_IN: StandInRoute[] = [...AGENT_ROUTES, ...SETTINGS_ROUTES];
