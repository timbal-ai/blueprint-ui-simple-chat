import { useRef, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";

import { ChevronDown, ChevronUp, MoreHorizontal } from "@/house/icons";
import { words } from "@/house/locale";
import { safeHref } from "@/lib/safe-url";
import { useMediaQuery } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { DropdownMenu, type DropdownMenuGroup } from "@/house/controls/dropdown-menu";
import { Tooltip } from "@/stacks/ui/tooltip";

import { ActionDrawer } from "./action-drawer";
import { useBarFit, type BarPart } from "./use-bar-fit";

export interface HeaderAct {
  id: string;
  label: string;
  /** What it does. A write is a person's gesture: this runs on the click, never on its own. */
  onSelect: () => void;
  /** The glyph of its row in the menu, of its button among `tools`, or beside a primary that adds. Any other named button is its label alone. */
  icon?: ReactNode;
  /** The view's one filled act. At most one, and none when the body already holds that act next to what it acts on. */
  primary?: boolean;
  /** The primary in near-black instead of blue, on a screen that asks for it. */
  ink?: boolean;
  destructive?: boolean;
  disabled?: boolean;
  /** A named act that is under way: its button keeps its width and spins. */
  loading?: boolean;
}

export interface HeaderActGroup {
  /** A heading over the group in the menu ("Print"); the first group goes without one. */
  label?: string;
  acts: HeaderAct[];
}

export interface HeaderStep {
  /** Carry the list origin through a same-tab step. A new tab gets the plain address. */
  state?: unknown;
  /** The record before this one in the list it was opened from: its path, or what stepping does. Left out at the start. */
  previous?: string | (() => void);
  /** The record after this one. Left out at the end. */
  next?: string | (() => void);
}

export interface HeaderActionsProps {
  /** The acts said by name, the most used first. `shown` of them stay in the bar and the rest fold into the menu; on a phone all of them fold but the primary, and the primary too when the title needs its room. */
  acts?: HeaderAct[];
  /** A few universal acts as glyphs in one capsule (copy, preview, delete), each with its label for the tooltip and assistive tech. */
  tools?: HeaderAct[];
  /** Everything else, in groups, behind «…». More than seven acts and the menu opens on a search. */
  more?: HeaderActGroup[];
  /** Previous and next, only where the record was opened from a list. */
  step?: HeaderStep;
  /** How many named acts stay in the bar. */
  shown?: number;
  className?: string;
}

const SEARCH_FROM = 8;
const RAISED = "rounded-full bg-[var(--btn-raised-bg)] shadow-(--shadow-btn-secondary)";
const GLYPH = "grid size-7 shrink-0 place-items-center rounded-full text-ink outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) hover:bg-fill-hover focus-visible:shadow-(--shadow-focus) aria-expanded:bg-fill-hover pointer-coarse:size-11 [&_svg]:size-4";

/**
 * A page's acts in the header, as the reference's admin sets them: a few named
 * buttons, the rest behind one «…» (grouped, searched when the list is long,
 * every row with its muted glyph), the primary at the right, and previous and
 * next as one pair at the end when the record was opened from a list. The
 * named ones are the white raised face the header gives a secondary act.
 *
 * It goes in `ScreenHeader`'s `actions`. Nothing in it is decoration: an act
 * with nothing to do is left out, not drawn disabled, and the pair is drawn
 * only when there is a list to step through.
 *
 * The header is one line at every width: what does not fit beside the title
 * folds into «…» (`useBarFit`), which on a phone opens a drawer from the foot
 * of the screen (`ActionDrawer`) instead of a menu.
 */
export function HeaderActions({ acts = [], tools = [], more = [], step, shown = 2, className }: HeaderActionsProps) {
  const phone = useMediaQuery("(max-width: 639.98px)");
  const row = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const primary = acts.find((act) => act.primary);
  const others = acts.filter((act) => act !== primary);
  // On a phone only the primary keeps its name, or the one act there is: «…» with a single row in it saves nothing.
  const alone = others.length === 1 && !primary && !tools.length && !more.some((group) => group.acts.length > 0);
  const nameable = phone && !alone ? [] : others.slice(0, Math.max(0, shown - (primary ? 1 : 0)));
  const glyphs = phone ? [] : tools.filter((tool) => tool.icon);
  const stepping = step && (step.previous || step.next) ? step : undefined;
  const always = others.length > nameable.length || tools.length > glyphs.length || more.some((group) => group.acts.length > 0);
  const parts: { part: BarPart; label?: string }[] = [
    ...nameable.map((act) => ({ part: "named" as const, label: act.label })),
    ...(glyphs.length ? [{ part: "tools" as const, label: always ? "more" : "" }] : always ? [{ part: "menu" as const }] : []),
    ...(primary ? [{ part: "primary" as const, label: primary.label }] : []),
    ...(stepping ? [{ part: "step" as const }] : []),
  ];
  const fold = useBarFit(row, parts, 0);

  const named = fold >= 1 ? [] : nameable;
  const inBar = fold < 3 ? primary : undefined;
  const pair = fold < 2 ? stepping : undefined;
  const go = (to: HeaderStep["previous"]) => {
    if (typeof to === "function") return to();
    const href = to?.startsWith("/") ? safeHref(to) : null;
    if (href) void navigate(href, { state: step?.state });
  };
  const steps: HeaderAct[] = stepping && !pair
    ? [
        { id: "step-previous", label: words.record.previous, icon: <ChevronUp />, disabled: !stepping.previous, onSelect: () => go(stepping.previous) },
        { id: "step-next", label: words.record.next, icon: <ChevronDown />, disabled: !stepping.next, onSelect: () => go(stepping.next) },
      ]
    : [];
  const groups = [
    { acts: [...(primary && !inBar ? [primary] : []), ...others.filter((act) => !named.includes(act))] },
    { acts: tools.filter((tool) => !glyphs.includes(tool)) },
    ...more,
    { acts: steps },
  ].filter((group) => group.acts.length > 0);
  const inGroup = glyphs.length > 0;
  const menu = !groups.length ? null : phone ? (
    <ActionDrawer groups={groups} triggerClassName={cn(GLYPH, RAISED)} />
  ) : (
    <ActionMenu groups={groups} inGroup={inGroup} />
  );
  if (!parts.length) return null;
  return (
    <div ref={row} data-slot="header-actions" className={cn("flex max-w-full min-w-0 items-center justify-end gap-2", className)}>
      {named.map((act) => (
        <ActButton key={act.id} act={act} />
      ))}
      {inGroup ? (
        <div role="group" data-part="tools" data-part-label={menu ? "more" : ""} className={cn("flex shrink-0 items-center px-0.5", RAISED)}>
          {glyphs.map((tool) => (
            <Tooltip key={tool.id} content={tool.label} placement="bottom">
              <button type="button" aria-label={tool.label} disabled={tool.disabled || tool.loading} onClick={tool.onSelect} className={cn(GLYPH, "disabled:text-ink-disabled")}>
                {tool.icon}
              </button>
            </Tooltip>
          ))}
          {menu}
        </div>
      ) : menu ? (
        <div data-part="menu" className="flex shrink-0">{menu}</div>
      ) : null}
      {inBar ? <ActButton act={inBar} primary /> : null}
      {pair ? <StepPair step={pair} /> : null}
    </div>
  );
}

function ActButton({ act, primary }: { act: HeaderAct; primary?: boolean }) {
  return (
    <Button
      size="xs"
      data-part={primary ? "primary" : "named"}
      data-part-label={act.label}
      variant={act.destructive ? "destructive" : primary ? "primary" : "secondary"}
      className={primary && act.ink ? "button-ink" : undefined}
      leadingIcon={primary ? act.icon : undefined}
      disabled={act.disabled}
      loading={act.loading}
      onClick={act.onSelect}
    >
      {act.label}
    </Button>
  );
}

/** The «…» and its menu: the house menu face, its rows' glyphs muted, a search when the list is long. */
export function ActionMenu({ groups, inGroup = false, label = words.actions.more }: { groups: HeaderActGroup[]; inGroup?: boolean; label?: string }) {
  const menu: DropdownMenuGroup[] = groups.map((group) => ({
    label: group.label,
    items: group.acts.map((act) => ({
      id: act.id,
      label: act.label,
      icon: act.icon ? <span aria-hidden className="grid size-(--menu-slot) place-items-center text-(--menu-glyph) [&_svg]:size-4">{act.icon}</span> : undefined,
      destructive: act.destructive,
      disabled: act.disabled || act.loading,
      onSelect: act.onSelect,
    })),
  }));
  const count = groups.reduce((sum, group) => sum + group.acts.length, 0);
  if (!count) return null;
  return (
    <DropdownMenu
      className="action-menu"
      width={260}
      trigger={<MoreHorizontal aria-hidden />}
      triggerLabel={label}
      triggerClassName={cn(GLYPH, !inGroup && RAISED)}
      align="end"
      search={count >= SEARCH_FROM ? words.actions.search : undefined}
      emptyLabel={words.actions.none}
      groups={menu}
    />
  );
}

/** Previous and next in one capsule, as the admin's ⌃⌄: a side with nowhere to go is drawn and cannot be pressed. */
export function StepPair({ step }: { step: HeaderStep }) {
  return (
    <span role="group" data-part="step" aria-label={words.actions.step} className={cn("flex shrink-0 items-center px-0.5", RAISED)}>
      <StepButton state={step.state} to={step.previous} label={words.record.previous}>
        <ChevronUp aria-hidden />
      </StepButton>
      <StepButton state={step.state} to={step.next} label={words.record.next}>
        <ChevronDown aria-hidden />
      </StepButton>
    </span>
  );
}

function StepButton({ to, state, label, children }: { state?: unknown; to: HeaderStep["previous"]; label: string; children: ReactNode }) {
  const href = typeof to === "string" && to.startsWith("/") ? safeHref(to) : null;
  if (href) {
    return (
      <Link to={href} state={state} aria-label={label} className={GLYPH}>
        {children}
      </Link>
    );
  }
  return (
    <button type="button" aria-label={label} disabled={typeof to !== "function"} onClick={typeof to === "function" ? to : undefined} className={cn(GLYPH, "disabled:pointer-events-none disabled:text-ink-disabled")}>
      {children}
    </button>
  );
}
