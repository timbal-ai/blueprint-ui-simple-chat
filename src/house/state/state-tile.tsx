import type { ComponentPropsWithoutRef } from "react";

import { STATES, type StateId } from "@/app/states";
import { cn } from "@/lib/utils";

/**
 * A state as a filled, raised block: a day of a calendar, a slot of a plan,
 * a cell of a grid of time (`styles/raised.css`). It takes the state's
 * text-bearing fill and the word that reads on it from `src/app/states.ts`;
 * without a state it is a free slot. `planned` lays stripes over the fill,
 * for what is booked but not yet real.
 *
 * It is a `button` when it opens something (`onClick`), a `span` otherwise,
 * and it carries whatever it is given: the state's word, a figure, nothing.
 * A `span` keeps its `aria-label` (then read as one image), `title`, `id`
 * and `style`; the other props are a button's.
 */
export function StateTile({
  state,
  planned = false,
  className,
  children,
  ...rest
}: {
  /** A key of `src/app/states.ts`; one the project has not named is a free slot's face. */
  state?: StateId | (string & {}) | null;
  planned?: boolean;
} & ComponentPropsWithoutRef<"button">) {
  const tone = state ? STATES[state as StateId]?.tone : undefined;
  const classes = cn("raised", planned && "raised-planned", className);
  if (rest.onClick) {
    return (
      <button type="button" data-tone={tone} className={cn(classes, "outline-none focus-visible:shadow-(--shadow-focus)")} {...rest}>
        {children}
      </button>
    );
  }
  const { "aria-label": label, title, id, style } = rest;
  return (
    <span data-tone={tone} className={classes} role={label ? "img" : undefined} aria-label={label} title={title} id={id} style={style}>
      {children}
    </span>
  );
}
