import { useRef, useState, type ReactNode } from "react";
import { monthStart, shiftMonth } from "@/house/controls/calendar-days";
import { CalendarGrid } from "@/house/controls/calendar-grid";
import { DatePicker } from "@/house/controls/date-picker";
import { GlyphButton } from "@/house/controls/glyph-button";
import { dateBounds } from "@/house/controls/single-date";
import { day, dayMonthYear, monthName, num, today } from "@/house/format";
import { CalendarDays, Check, ChevronLeft, ChevronRight, X } from "@/house/icons";
import { words } from "@/house/locale";
import { AnchoredPanel } from "@/house/overlay/panel";
import { dateOf, dayOf } from "@/house/time/period";
import { useMediaQuery } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";
import { Avatar } from "@/stacks/ui/avatar";
import { useRecordAction, type Action } from "./record-actions";
import { RecordMenu } from "./record-menu";

export interface PropertyOption { id: string; label: string; icon?: ReactNode }
type Field<T> = { value: T; onChange?: Action<T> };
export type Property = { id: string; label: string } & (
  | ({ kind: "state" | "priority" | "person" | "choice"; options: readonly PropertyOption[] } & Field<string>)
  | ({ kind: "labels"; options: readonly PropertyOption[] } & Field<readonly string[]>)
  | ({ kind: "number"; options: readonly number[]; unit?: string } & Field<number>)
  | ({ kind: "date" } & Field<string | null>)
  | { kind: "text"; value: ReactNode; onChange?: never }
);
export interface PropertiesPanelProps {
  fields: readonly Property[];
  title?: string;
  reference?: string;
  className?: string;
}

const t = words.parts.datagrid.facts;

function PropertyDate({ label, value, disabled, pick }: { label: string; value: string | null; disabled: boolean; pick: (date: string | null) => void }) {
  const phone = useMediaQuery("(max-width: 639px)");
  const trigger = useRef<HTMLButtonElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const [cursor, setCursor] = useState<string>();
  if (!phone) return <DatePicker aria-label={label} disabled={disabled} placeholder={t.none} value={value ? dateOf(value) : null}
    className="min-w-0 flex-1 [&>button]:border-transparent! [&>button]:bg-transparent! [&>button]:px-1! [&>button]:shadow-none! [&>button:hover]:bg-fill! [&>button>svg:last-child]:hidden @max-[9rem]/date:[&>button>svg:first-child]:hidden"
    onValueChange={date => pick(date ? dayOf(date) : null)} />;
  return <>
    <button ref={trigger} type="button" aria-label={`${label}: ${value ? dayMonthYear(value) : t.none}`} disabled={disabled}
      className="flex min-h-11 flex-1 items-center gap-1.5 px-1 text-left" aria-haspopup="dialog" onClick={() => setCursor(value ?? today())}>
      <CalendarDays className="size-4 shrink-0" />{value ? day(value) : t.none}
    </button>
    <AnchoredPanel label={label} anchor={trigger} open={!!cursor} close={() => setCursor(undefined)}>
      {cursor && <div ref={grid} className="px-2 [&_[role=gridcell]]:min-h-11">
        <div className="flex items-center justify-between">
          <GlyphButton label={words.dateControls.previousMonth} variant="ghost" onClick={() => setCursor(shiftMonth(cursor, -1))}><ChevronLeft /></GlyphButton>
          <span className="text-sm font-medium">{monthName(cursor)}</span>
          <GlyphButton label={words.dateControls.nextMonth} variant="ghost" onClick={() => setCursor(shiftMonth(cursor, 1))}><ChevronRight /></GlyphButton>
        </div>
        <CalendarGrid month={monthStart(cursor)} cursor={cursor} bounds={dateBounds()} today={today()} selection={value ? { from: value } : undefined}
          onMove={date => {
            setCursor(date);
            requestAnimationFrame(() => grid.current?.querySelector<HTMLButtonElement>('[role="gridcell"][tabindex="0"]')?.focus());
          }} onPick={date => { setCursor(undefined); pick(date); }} />
      </div>}
    </AnchoredPanel>
  </>;
}

function Value({ field }: { field: Property }) {
  const { busy, run } = useRecordAction();
  function edit<T>(before: T, after: T, save?: Action<T>) {
    if (save && before !== after) void run(() => save(after), () => save(before), `${field.label} · ${t.saved}`);
  }
  if (field.kind === "text") return field.value;
  if (field.kind === "date") return field.onChange
    ? <div className="@container/date group/date flex w-full min-w-0 items-center">
        <PropertyDate label={field.label} value={field.value} disabled={busy} pick={date => edit(field.value, date, field.onChange)} />
        {field.value && <GlyphButton size="xs" variant="ghost" disabled={busy} label={words.parts.datagrid.comment.clearDate}
          className="focus-visible:opacity-100 group-hover/date:opacity-100 max-sm:size-11! sm:opacity-0"
          onClick={() => edit(field.value, null, field.onChange)}><X /></GlyphButton>}
      </div>
    : field.value ? dayMonthYear(field.value) : t.none;

  const options: PropertyOption[] = field.kind === "number"
    ? field.options.map(n => ({ id: String(n), label: `${num(n)} ${field.unit ?? ""}`.trim() }))
    : field.options.map(o => ({ ...o, icon: o.icon ?? (field.kind === "person" && o.id ? <Avatar size="xs" name={o.label} /> : undefined) }));
  const selected = field.kind === "labels" ? field.value : [String(field.value)];
  const current = options.filter(o => selected.includes(o.id));
  const content = current.length ? current.map(o => field.kind === "labels"
    ? <span key={o.id} className="rounded-full bg-fill px-2 py-0.5 text-xs">{o.label}</span>
    : <span key={o.id} className="flex min-w-0 items-center gap-1.5">{o.icon}{o.label}</span>) : selected.join(", ") || t.none;
  if (!field.onChange) return content;
  return <div className="w-full [&>div]:w-full"><RecordMenu label={field.label} className="action-menu" align="end" width={272} trigger={content} triggerLabel={`${field.label}: ${current.map(o => o.label).join(", ") || t.none}`}
    triggerClassName="flex min-h-9 w-full flex-wrap items-center gap-1 rounded-lg px-1.5 py-1 text-left hover:bg-fill aria-expanded:bg-fill max-sm:min-h-11"
    search={field.kind === "number" ? undefined : `${t.find} · ${field.label}`} value={selected}
    onValueChange={ids => { if (field.kind === "labels") edit(field.value, ids, field.onChange); }}
    groups={[{ label: field.kind === "number" ? field.label : undefined, items: options.map(o => ({
      ...o, disabled: busy, checkbox: field.kind === "labels",
      icon: <span className="flex items-center gap-1.5">{field.kind !== "labels" && <span className="size-3.5">{selected.includes(o.id) && <Check className="size-3.5" />}</span>}{o.icon}</span>,
      onSelect: () => {
        if (field.kind === "number") edit(field.value, Number(o.id), field.onChange);
        else if (field.kind !== "labels") edit(field.value, o.id, field.onChange);
      },
    })) }]} /></div>;
}

export function PropertiesPanel({ fields, title = t.title, reference, className }: PropertiesPanelProps) {
  return <section className={cn("min-w-0 rounded-2xl bg-surface-sunken p-4 text-body text-ink wrap-anywhere", className)}>
    <div className="mb-3 flex items-center justify-between gap-2"><h3 className="text-heading font-medium">{title}</h3><span className="text-xs text-ink-secondary">{reference}</span></div>
    <dl className="space-y-0.5">{fields.map(field => <div key={field.id} className="flex min-h-9 items-center gap-1">
      <dt className="w-1/3 shrink-0 text-xs text-ink-secondary">{field.label}</dt>
      <dd className={cn("flex min-w-0 flex-1 flex-wrap items-center gap-1", !field.onChange && "px-1.5")}><Value field={field} /></dd>
    </div>)}</dl>
  </section>;
}
