import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { DottedMap, LiveMark, type DottedMapCrop, type DottedMapProps } from "@/house/figures/dotted-map";
import { num } from "@/house/format";
import { ChevronRight } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/stacks/ui/skeleton";
import "@/styles/home-welcome.css";

/** One kind of thing that waits for this person, and the screen where it is dealt with. */
export interface HomeWaiting {
  /** The act, not the module: "Decide purchases". */
  label: string;
  /** Undefined while it is read. With none waiting the row is not drawn. */
  count: number | undefined;
  to: string;
}

export interface HomeWelcomeProps {
  /** "Good morning, Alex" (`greeting()` in `@/house/format`). */
  greeting: string;
  /** One thing that is true today, from the data. Undefined while it loads; `null` when there is nothing to say. */
  line?: ReactNode;
  /** The question to the assistant: `PromptBox` with `mark`. */
  ask?: ReactNode;
  waiting?: readonly HomeWaiting[];
  /** What moves now, by name and number, and where it is followed. It leads the map. */
  live?: { label: string; count: number | undefined; to: string };
  /** The land and the points on it. Only for a product whose work happens in places. */
  map?: Pick<DottedMapProps, "outline" | "points" | "callout" | "label">;
  className?: string;
}

/** The land larger than its box, cut by the sheet's edges. A point never falls under the words on the left. */
const CROP: DottedMapCrop = { zoom: 1.4, bleed: [0.1, 0.05], inset: { top: 48, right: 28, bottom: 28, left: 60 }, aspect: 1.25 };

/**
 * The top of a home page: who arrives, one line of what is new, the question
 * to the assistant and what waits, each a link with its count. What moves now
 * is a dotted map in the page's corner, behind the words.
 *
 * On a wide page the words are centred and the map has the right to itself.
 * On a phone, or beside the docked assistant, they start at the left with the
 * map behind them, so the question is in reach without scrolling, and what
 * waits is a list of full-width rows for the thumb.
 *
 * @avoid Figures here: they go in the header (`MetricStrip` with
 *   `size="compact"`), under this block on a phone.
 */
export function HomeWelcome({ greeting, line, ask, waiting = [], live, map, className }: HomeWelcomeProps) {
  const reading = waiting.length > 0 && waiting.every((item) => item.count === undefined);
  const shown = waiting.filter((item) => item.count);
  return (
    <section aria-label={greeting} data-map={map ? "" : undefined} className={cn("home-welcome", className)}>
      {map ? (
        <div className="home-map">
          <DottedMap {...map} crop={CROP} fade="top-right" captionClassName="home-map-caption" />
        </div>
      ) : null}
      <div className="home-words">
        <p className="text-2xl font-medium text-balance text-ink">{greeting}</p>
        {line === undefined ? <Skeleton shape="line" width={280} height={20} className="home-line-room max-w-full" /> : line === null ? null : <p className="home-line text-balance">{line}</p>}
        {live ? (
          <Link to={live.to} className="home-live">
            <LiveMark live={Boolean(live.count)} />
            <span className="text-ink-secondary">{live.label}</span>
            <span className="font-medium text-ink tabular-nums">{live.count === undefined ? "—" : num(live.count)}</span>
          </Link>
        ) : null}
      </div>
      {ask ? <div className="home-ask">{ask}</div> : null}
      {reading ? (
        <div aria-hidden className="home-waiting">
          {waiting.map((item) => <span key={item.to} className="home-waiting-row"><Skeleton shape="line" width={120} height={12} /></span>)}
        </div>
      ) : shown.length ? (
        <nav aria-label={words.blocks.home.waiting} className="home-waiting">
          {shown.map((item) => (
            <Link key={item.to} to={item.to} className="home-waiting-row">
              <span className="min-w-0 truncate">{item.label}</span>
              <span className="home-waiting-count">{num(item.count)}</span>
              <ChevronRight aria-hidden className="home-waiting-go" />
            </Link>
          ))}
        </nav>
      ) : null}
    </section>
  );
}
