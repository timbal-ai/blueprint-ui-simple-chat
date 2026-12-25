import type { IconComponent } from "@/house/icons";

/** The languages the house speaks: its own words (`@/house/locale`) and the base's (`scripts/locales`). */
export type Locale = "en" | "es" | "ca";

/** Speech to text for the composer's dictation: the recorded audio in, the words out. */
export type Transcribe = (audio: Blob, signal: AbortSignal) => Promise<string>;

export interface CopilotConfig {
  /** The workforce the copilot talks to. `null`: the first one the project lists. */
  agent: string | null;
  /** What the copilot is called on the rail, the pill and its panel. */
  name: string;
  /** The one question an empty conversation shows under the mark. */
  welcome: string;
  /** A tool call's name as the person reads it: `{ search_invoices: "Searching invoices" }`. */
  toolLabels: Record<string, string>;
  /** API prefixes whose reads are refetched when an answer ends (the agent may have written). */
  refresh: string[];
  /** Dictation: `postAudio("/api/transcriptions")` once the API has the route. `null`: no dictation glyph. */
  transcribe: Transcribe | null;
}

/** One kind of result the search answers with: a chip that narrows the list, and the group it is shown in. */
export interface SearchKind {
  id: string;
  label: string;
  icon: IconComponent;
}

export interface SearchConfig {
  /** `GET <path>?q=` answers `{ results: SearchResult[] }`. `null`: the palette finds places only. */
  path: string | null;
  kinds: SearchKind[];
}

/** One choice of the rail's scope menu. */
export interface ScopeOption {
  id: string;
  label: string;
}

export interface ScopeGroup {
  label?: string;
  options: ScopeOption[];
}

export interface ScopeConfig {
  /** The query parameter every scoped read carries: `region` → `/api/orders?region=north`. */
  param: string;
  /** The whole set, chosen when nothing narrower is: "All regions". */
  all: string;
  /** The choices, grouped. A hook: it may read the API (`useApiQuery`). */
  useGroups: () => ScopeGroup[];
}

export interface LiveConfig {
  /** `GET <path>` streams server-sent events, each a JSON frame with a `type`. */
  path: string;
  /** Which reads a frame's type makes stale: `{ invoice: ["/api/invoices", "/api/review"] }`. */
  touches: Record<string, string[]>;
}

/** The street map under every map piece: real, everywhere, with no key. */
export interface MapConfig {
  /** A TileJSON of vector tiles in the OpenMapTiles schema. The only address outside `/api` the product reads (S1). */
  tiles: string;
  /** The credit its licence asks for, shown under each map. */
  credit: string;
  creditHref: string;
}

export interface HouseConfig {
  /** The product's name: the rail's head, the tab's title. */
  name: string;
  locale: Locale;
  /** ISO 4217: money is written in it everywhere. */
  currency: string;
  /** IANA zone for clock times and "today". `undefined`: the browser's. */
  timeZone: string | undefined;
  /** `compact` for screens read all day; `comfortable` for occasional use. */
  density: "compact" | "comfortable";
  /**
   * The rail's ground in the light theme (its colours are in `src/styles/theme.css`): `dark` near-black,
   * `navy` and `forest` for a dark brand, `white`, `light` grey, warm `sand` or cool `mist` for a lighter
   * product. The dark theme is always near-black.
   */
  rail: "dark" | "navy" | "forest" | "white" | "light" | "sand" | "mist";
  copilot: CopilotConfig | null;
  /** `null`: maps show only the shapes a page passes (a place with no way out to the internet). */
  map: MapConfig | null;
  search: SearchConfig;
  scope: ScopeConfig | null;
  live: LiveConfig | null;
  /** Where reads and writes go: the API, or the typed stand-in in `src/domain` (`bun run dev:ui`). */
  data: "api" | "stand-in";
  /** The platform's sign-in: always in a production build, in development when a Timbal project is configured; never on the stand-in. */
  auth: boolean;
  /** The gallery at `/gallery`. Never in a product build. */
  showcase: boolean;
  /** The copilot's live call (the composer's mic). */
  voice: boolean;
  /** Files in the copilot's composer; even on, the attach control shows only where the API serves `POST /files/upload`. */
  attachments: boolean;
}
