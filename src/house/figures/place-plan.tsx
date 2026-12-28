import type { CSSProperties, ReactNode } from "react";

import { STATES, type StateId } from "@/app/states";
import { StateTile } from "@/house/state/state-tile";
import { cn } from "@/lib/utils";
import "@/styles/place-plan.css";

/** One place of the plan: a room, a bay, a table, a machine. */
export interface PlanPlace {
  id: string;
  /** What is written on it: "214", "Kitchen". */
  label: string;
  /** What it is in, when it is in something: a key of `src/app/states.ts`. A place with nothing going on is quiet. */
  state?: StateId | (string & {}) | null;
  /** Booked or expected, not yet true: stripes over the fill. */
  planned?: boolean;
  /** One glyph for what the state does not say: a lock on a room that is not sold. */
  mark?: ReactNode;
  /** The line under the name of a wide place: "Boiler check in 6 days". */
  note?: string;
  /** What a screen reader hears after the name and the state: "not sold tonight". */
  said?: string;
}

/** A floor, an aisle, a wing: its places in the order they stand. */
export interface PlanLevel {
  id: string;
  label: string;
  places: readonly PlanPlace[];
  /** Few and named (the kitchen, the garage): tiles with a title and a line, instead of a run of numbers. */
  wide?: boolean;
}

export interface PlacePlanProps {
  /** What it draws, for assistive tech: "Rooms of the hotel". */
  label: string;
  /** From the top of the building down, or from the door in. */
  levels: readonly PlanLevel[];
  selected?: string | null;
  /** Press a place to read it. Without it the plan is only read. */
  onSelect?: (place: PlanPlace) => void;
  /** What a mark means, beside the states in the key. */
  marks?: readonly { mark: ReactNode; label: string }[];
  className?: string;
}

/**
 * A building as it stands: a row per floor, a tile per room, each in the
 * colour of what is happening there. It is read as a place, not as a list, so
 * someone who knows the building finds the problem before reading a word.
 *
 * Rooms of one floor share their width with the longest floor, so the columns
 * line up from top to bottom; a phone breaks each floor in two or three lines.
 */
export function PlacePlan({ label, levels, selected, onSelect, marks = [], className }: PlacePlanProps) {
  const most = Math.max(1, ...levels.filter((level) => !level.wide).map((level) => level.places.length));
  const used = [...new Set(levels.flatMap((level) => level.places.map((place) => place.state)))].filter((state): state is StateId => Boolean(state && state in STATES));
  const order = Object.keys(STATES);
  used.sort((a, b) => order.indexOf(a) - order.indexOf(b));

  return (
    <section aria-label={label} className={cn("place-plan", className)}>
      {levels.map((level) => (
        <div key={level.id} role="group" aria-label={level.label} className="place-level" data-wide={level.wide || undefined}>
          <span aria-hidden className="place-level-name">{level.label}</span>
          <div className="place-row" style={{ "--places": level.wide ? level.places.length : most } as CSSProperties}>
            {level.places.map((place) => (
              <Tile key={place.id} place={place} wide={level.wide} picked={place.id === selected} onSelect={onSelect} />
            ))}
          </div>
        </div>
      ))}
      {used.length || marks.length ? (
        <ul className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-secondary">
          {used.map((state) => (
            <li key={state} className="flex items-center gap-1.5">
              <StateTile state={state} className="size-3.5 rounded-sm" />
              {STATES[state].label}
            </li>
          ))}
          {marks.map((item) => (
            <li key={item.label} className="flex items-center gap-1.5 [&_svg]:size-3.5">
              {item.mark}
              {item.label}
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

function Tile({ place, wide, picked, onSelect }: { place: PlanPlace; wide?: boolean; picked: boolean; onSelect?: PlacePlanProps["onSelect"] }) {
  const word = place.state && place.state in STATES ? STATES[place.state as StateId].label : null;
  return (
    <StateTile
      state={place.state}
      planned={place.planned}
      aria-label={[place.label, word, place.note, place.said].filter(Boolean).join(", ")}
      aria-pressed={onSelect ? picked : undefined}
      onClick={onSelect ? () => onSelect(place) : undefined}
      className={cn("place-tile", wide && "place-tile-wide", !place.state && "text-ink-tertiary", picked && "ring-2 ring-ink")}
    >
      {place.mark}
      <span className={cn("max-w-full truncate", (wide || place.state) && "font-semibold")}>{place.label}</span>
      {wide && place.note ? <span className="max-w-full truncate text-xs">{place.note}</span> : null}
    </StateTile>
  );
}
