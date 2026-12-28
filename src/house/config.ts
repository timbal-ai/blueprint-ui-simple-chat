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

/** What tells this product from the next one built with the same pieces. The accent's shades and their contrast are worked out from the one colour. */
export interface LookConfig {
  /** One colour, `#rrggbb`: the brand's own, or one that suits the business. Never the red of what destroys. */
  accent: string;
  /** Where the places are, from 1024px: a rail at the left, or a bar across the top for a product with few places. */
  nav: "rail" | "top";
  /**
   * The ground of the rail or the bar in the light theme (`src/styles/identity.css`): `dark` near-black, `navy`, `forest` or `brand`
   * (the accent, very deep) for a dark one; `white`, `light` grey, warm `sand`, cool `mist` or `tint` (a breath of the accent)
   * for a light one. The dark theme is always near-black.
   */
  rail: "dark" | "navy" | "forest" | "brand" | "white" | "light" | "sand" | "mist" | "tint";
  /** One cut for every card and control: `soft` rounds the cards and makes capsules of what is pressed, `medium` rounds both a little, `tight` leaves them almost square. */
  corners: "soft" | "medium" | "tight";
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
  look: LookConfig;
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
