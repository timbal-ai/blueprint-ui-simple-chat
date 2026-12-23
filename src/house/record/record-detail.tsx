import { useEffect, type ReactNode } from "react";

import { ChevronDown, ChevronUp, X } from "@/house/icons";
import { Panel, PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import type { Tone } from "@/house/state/define";
import { cn } from "@/lib/utils";
import { IconButton } from "@/stacks/ui/icon-button";
import { SideSheet } from "@/house/controls/side-sheet";

/** Where the record sits in the list it was opened from, from 0. */
export interface RecordPosition {
  index: number;
  count: number;
}

export interface RecordDetailProps {
  /** `sheet` slides over the page from the right; `dock` stands beside the list, as tall as it, and scrolls inside itself. */
  as?: "sheet" | "dock";
  /** The sheet's state. A dock shows whenever it is mounted. */
  open?: boolean;
  onClose: () => void;
  title: ReactNode;
  /** The record's state, under its name. */
  badges?: ReactNode;
  /** One quiet line after the badges: whose it is, when. */
  subtitle?: ReactNode;
  position?: RecordPosition;
  /** Opens the record before (-1) or after (1) this one; also on the arrow keys. */
  onStep?: (direction: 1 | -1) => void;
  /** The one action. */
  footer?: ReactNode;
  /** The sheet's width. */
  width?: number;
  className?: string;
  children: ReactNode;
}

const SECTIONS = "flex flex-col divide-y divide-hairline *:py-5 *:first:pt-1 *:last:pb-1";
// Keys that belong to what has focus: arrows there move a cursor, a slider, a menu, not the record.
const OWN_KEYS = "input, textarea, select, [aria-haspopup], [contenteditable], [role=slider], [role=listbox], [role=menu], [role=combobox], [role=radio], [role=tab]";

/** The arrow keys step through the list the record was opened from. */
function useStepKeys(active: boolean, position: RecordPosition | undefined, onStep: ((direction: 1 | -1) => void) | undefined) {
  const first = !position || position.index <= 0;
  const last = !position || position.index >= position.count - 1;
  useEffect(() => {
    if (!active || !onStep) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      if ((event.target as HTMLElement | null)?.closest(OWN_KEYS)) return;
      if (event.key === "ArrowDown" && !last) {
        event.preventDefault();
        onStep(1);
      } else if (event.key === "ArrowUp" && !first) {
        event.preventDefault();
        onStep(-1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, onStep, first, last]);
  return { first, last };
}

function Stepper({ position, onStep, first, last }: { position: RecordPosition; onStep: (direction: 1 | -1) => void; first: boolean; last: boolean }) {
  return (
    <>
      <span className="pr-1 whitespace-nowrap tabular-nums">{words.record.position(position.index + 1, position.count)}</span>
      <IconButton variant="ghost" size="sm" aria-label={words.record.previous} disabled={first} onClick={() => onStep(-1)}>
        <ChevronUp />
      </IconButton>
      <IconButton variant="ghost" size="sm" aria-label={words.record.next} disabled={last} onClick={() => onStep(1)}>
        <ChevronDown />
      </IconButton>
    </>
  );
}

/**
 * A record opened from its list, laid out as a side sheet
 * block: where it sits in the list with previous and next, its name, its
 * state, then sections parted by a line (`SheetSection`), each one a
 * different kind of thing: figures, facts, lines of money, a tracker, a
 * banner, other records it belongs with. The one action sits in the footer.
 *
 * The same record is a `sheet` over the page or a `dock` beside the list
 * (`ListDetail` picks by the page's width). A record is worth opening: it says
 * more than the row did. If all there is to say is four facts, they belong in
 * the table's columns.
 */
export function RecordDetail({ as = "sheet", open = true, onClose, title, badges, subtitle, position, onStep, footer, width = 460, className, children }: RecordDetailProps) {
  const { first, last } = useStepKeys(as === "dock" || open, position, onStep);
  const stepper = position && onStep && position.count > 1 ? <Stepper position={position} onStep={onStep} first={first} last={last} /> : null;
  const line =
    badges || subtitle ? (
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {badges}
        {subtitle ? <span className="min-w-0 truncate">{subtitle}</span> : null}
      </span>
    ) : null;

  if (as === "dock") {
    return (
      <Panel
        className={cn("min-h-0", className)}
        title={title}
        aside={
          <>
            {stepper}
            <IconButton variant="ghost" size="sm" aria-label={words.record.close} onClick={onClose}>
              <X />
            </IconButton>
          </>
        }
        bodyClassName="min-h-0"
      >
        {line ? <div className="px-4 pb-3 text-xs text-ink-tertiary">{line}</div> : null}
        <div className={cn(SECTIONS, "min-h-0 flex-1 overflow-y-auto border-t border-hairline px-4 *:last:pb-4")}>{children}</div>
        {footer ? <div className="border-t border-hairline px-4 py-3">{footer}</div> : null}
      </Panel>
    );
  }

  return (
    <SideSheet
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      width={width}
      title={title}
      meta={stepper ? <span className="flex items-center gap-0.5 pl-1 text-xs font-normal text-ink-tertiary">{stepper}</span> : undefined}
      description={line ? <span className="mt-1 flex">{line}</span> : undefined}
      footer={footer}
    >
      <div className={SECTIONS}>{children}</div>
    </SideSheet>
  );
}

/** What a dock says while no record is open: one quiet line in the card the record will fill. */
export function RecordDetailEmpty({ title, children, className }: { title: ReactNode; children: ReactNode; className?: string }) {
  return (
    <Panel className={cn("min-h-0", className)} title={title}>
      <PanelEmpty>{children}</PanelEmpty>
    </Panel>
  );
}

/** One part of a record, under the line that parts it from the one above. */
export function SheetSection({ title, aside, children, className }: { title?: ReactNode; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("flex min-w-0 flex-col gap-3", className)}>
      {title ? (
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-body font-medium text-ink">{title}</h3>
          {aside ? <span className="shrink-0 text-xs text-ink-tertiary tabular-nums">{aside}</span> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export interface SheetFigureItem {
  label: string;
  value: ReactNode;
  /** A quiet line under the figure. */
  hint?: ReactNode;
  tone?: Tone;
}

/** Peer figures only. Supporting dates belong in SheetFacts, not beside a headline amount. */
export function SheetFigures({ items }: { items: SheetFigureItem[] }) {
  return (
    <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,6.5rem),1fr))] gap-x-4 gap-y-3 wrap-anywhere">
      {items.map((item) => (
        <div key={item.label} className="flex min-w-0 flex-col">
          <dt className="text-xs text-ink-tertiary">{item.label}</dt>
          <dd data-tone={item.tone} className={cn("text-2xl tabular-nums text-ink", item.tone ? "text-tone-fg" : null)}>
            {item.value}
          </dd>
          {item.hint ? <dd className="text-pretty text-xs text-ink-secondary">{item.hint}</dd> : null}
        </div>
      ))}
    </dl>
  );
}

export interface SheetFact {
  label: string;
  /** Text, a link, a badge, a meter: whatever says it best. Leave a fact out rather than print a dash. */
  value: ReactNode;
}

/** Labels share their natural width, capped to leave space for the values.
 * In a narrow column each label moves above its value, not into a sliver. */
export function SheetFacts({ items }: { items: (SheetFact | null | false | undefined)[] }) {
  const facts = items.filter((item): item is SheetFact => Boolean(item));
  if (!facts.length) return null;
  return (
    <dl className="@container/facts grid min-w-0 grid-cols-[fit-content(40%)_minmax(0,1fr)] gap-x-4 gap-y-2.5 text-body wrap-anywhere">
      {facts.map((fact) => (
        <div key={fact.label} className="col-span-full grid min-w-0 grid-cols-1 items-baseline gap-y-0.5 @sm/facts:grid-cols-subgrid">
          <dt className="min-w-0 text-pretty text-ink-secondary">{fact.label}</dt>
          <dd className="min-w-0 text-ink">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export interface SheetLine {
  id: string;
  label: ReactNode;
  detail?: ReactNode;
  value: ReactNode;
}

/** Lines of money or of counts: what on the left, how much on the right, and the total under a line. */
export function SheetLines({ lines, total }: { lines: SheetLine[]; total?: { label: string; value: ReactNode } }) {
  return (
    <div className="flex min-w-0 flex-col text-body wrap-anywhere">
      <ul className="flex flex-col divide-y divide-hairline">
        {lines.map((line) => (
          <li key={line.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-2 first:pt-0">
            <span className="flex min-w-0 grow basis-32 flex-col">
              <span className="text-ink">{line.label}</span>
              {line.detail ? <span className="text-xs text-ink-tertiary">{line.detail}</span> : null}
            </span>
            <span className="ml-auto max-w-full text-right tabular-nums text-ink">{line.value}</span>
          </li>
        ))}
      </ul>
      {total ? (
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-hairline pt-2.5 font-medium text-ink">
          <span className="min-w-0 grow basis-32">{total.label}</span>
          <span className="ml-auto max-w-full text-right tabular-nums">{total.value}</span>
        </div>
      ) : null}
    </div>
  );
}

/** Other records this one belongs with (the same customer's invoices, the same project's tasks): each opens in its place. */
export function SheetLinks({ items, onOpen }: { items: { id: string; label: ReactNode; detail?: ReactNode; value?: ReactNode }[]; onOpen: (id: string) => void }) {
  return (
    <ul className="-mx-2 flex flex-col">
      {items.map((item) => (
        <li key={item.id}>
          <button
            type="button"
            onClick={() => onOpen(item.id)}
            className="flex w-full items-baseline justify-between gap-4 rounded-lg px-2 py-1.5 text-left text-body outline-none transition-colors duration-(--duration-quick) hover:bg-fill focus-visible:shadow-(--shadow-focus)"
          >
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-ink">{item.label}</span>
              {item.detail ? <span className="truncate text-xs text-ink-tertiary">{item.detail}</span> : null}
            </span>
            {item.value ? <span className="shrink-0 tabular-nums text-ink-secondary">{item.value}</span> : null}
          </button>
        </li>
      ))}
    </ul>
  );
}
