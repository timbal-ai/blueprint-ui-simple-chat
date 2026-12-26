import { useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { ChevronRight, EnterKey, Search, SelectChevrons, Tick, X } from "@/house/icons";
import { DateSpanPanel } from "@/house/list/date-span-panel";
import { matchesWords, periodOfValue, SPAN_OPTIONS, spanLabel, spanValue, startsAWord, withFilter, type TableFilter, type TableOption } from "@/house/list/table-filter";
import { words } from "@/house/locale";
import { FloatingPanel } from "@/house/menu/floating-panel";
import { useEscape } from "@/house/menu/use-escape";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/stacks/ui/checkbox";
import { Tooltip } from "@/stacks/ui/tooltip";

/** A field as the bar draws it: its options already counted. */
export interface BarField {
  id: string;
  label: string;
  kind?: "choice" | "date";
  /** Its values. A `date` field may leave them out: the bar offers this week, next 7 days… and "Between two days…". */
  options?: TableOption[];
}

export interface BarView {
  id: string;
  label: string;
  count?: number;
}

type Item =
  | { kind: "field"; key: string; field: BarField }
  | { kind: "value"; key: string; field: BarField; option: TableOption }
  | { kind: "between"; key: string; on: boolean }
  | { kind: "option"; key: string; option: TableOption; on: boolean }
  | { kind: "operator"; key: string; not: boolean; label: string; on: boolean };

/** How many values the bar offers while someone types: enough to be the answer, few enough to read. */
const OFFERED = 6;

const optionsOf = (field: BarField): TableOption[] => field.options ?? (field.kind === "date" ? SPAN_OPTIONS : []);
const nameOf = (field: BarField, value: string) => (field.kind === "date" ? spanLabel(value) : (optionsOf(field).find((option) => option.value === value)?.label ?? value));
/** "Status is", "Status is not", "Due:": what a token says before its values. */
const leadOf = (field: BarField, not?: boolean) => (not ? `${field.label} ${words.table.isNot}` : field.kind === "date" ? `${field.label}:` : `${field.label} ${words.table.is}`);

/** The key hint on the row Enter would act on, as the reference shows it: a small keycap with the return arrow and its name. */
function Hint() {
  return (
    <span aria-hidden className="table-key hidden shrink-0 sm:inline-flex">
      <EnterKey />
      {words.table.enter}
    </span>
  );
}

/** "All": the one primary split of a list, as a quiet word with the up-down chevrons and a small menu of its own. */
function ViewMenu({ views, view, onViewChange }: { views: BarView[]; view: BarView; onViewChange?: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useId();
  useEscape(open, () => {
    setOpen(false);
    button.current?.focus();
  });
  return (
    <>
      <button
        ref={button}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menu : undefined}
        onClick={() => setOpen((on) => !on)}
        className="table-bar-view"
      >
        {view.label}
        <SelectChevrons aria-hidden className="table-glyph" />
      </button>
      <FloatingPanel anchor={button} open={open} width={224} compact onOutside={() => setOpen(false)} id={menu} label={words.table.view}>
        <div role="menu" aria-label={words.table.view} className="menu-list">
          {views.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitemradio"
              aria-checked={item.id === view.id}
              onClick={() => {
                onViewChange?.(item.id);
                setOpen(false);
              }}
              data-current={item.id === view.id || undefined}
              className="menu-row"
            >
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {item.count !== undefined ? <span className="text-xs font-normal text-ink-secondary tabular-nums">{item.count}</span> : null}
              <Tick aria-hidden className={cn("menu-icon", item.id !== view.id && "opacity-0")} />
            </button>
          ))}
        </div>
      </FloatingPanel>
    </>
  );
}

/**
 * The one bar above a list: the view menu, a field you type in, and what is
 * applied as tokens. Clicking it opens the fields the list can be narrowed
 * by; picking one puts a token in the bar and offers that field's values as
 * checkboxes with an operator under them ("Is" / "Is not"); a date field
 * offers its stretches ("This week") and two days on a small calendar. Typing
 * searches the rows and offers what it names: a field ("Sta…" → Status) or a
 * value of any field ("late" → Status is Late), one Enter from a filter.
 * Backspace in the empty field removes the last token. The menu is drawn in
 * the body: nothing clips it.
 *
 * The bar holds no rows: `TablePanel` owns the state and passes it in.
 */
export function SearchFilterBar({
  fields,
  filters,
  onFiltersChange,
  query,
  onQueryChange,
  views,
  viewId,
  onViewChange,
  actions,
  placeholder = words.table.search,
}: {
  fields: BarField[];
  filters: TableFilter[];
  onFiltersChange: (filters: TableFilter[]) => void;
  query: string;
  onQueryChange: (query: string) => void;
  views?: BarView[];
  viewId?: string;
  onViewChange?: (id: string) => void;
  /** At the right end, inside the bar: the columns button. */
  actions?: ReactNode;
  placeholder?: string;
}) {
  const uid = useId();
  const anchor = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState<string | null>(null);
  const [pendingNot, setPendingNot] = useState(false);
  const [hot, setHot] = useState(0);
  /** The calendar of a date field, in the menu's place. */
  const [between, setBetween] = useState(false);

  const picked = pick ? fields.find((field) => field.id === pick) : undefined;
  const current = pick ? filters.find((filter) => filter.field === pick) : undefined;
  const not = current?.not ?? pendingNot;

  const items = useMemo<Item[]>(() => {
    if (!picked) {
      const named = fields.filter((field) => matchesWords(field.label, query)).map((field): Item => ({ kind: "field", key: field.id, field }));
      if (query.trim().length < 2) return named;
      const values = fields.flatMap((field) => {
        const has = filters.find((filter) => filter.field === field.id)?.values ?? [];
        return optionsOf(field)
          .filter((option) => option.count !== 0 && !has.includes(option.value) && startsAWord(option.label, query))
          .slice(0, 3)
          .map((option): Item => ({ kind: "value", key: `v:${field.id}:${option.value}`, field, option }));
      });
      return [...named, ...values.slice(0, OFFERED)];
    }
    const on = new Set(current?.values ?? []);
    const options = optionsOf(picked).filter((option) => matchesWords(option.label, query));
    if (picked.kind === "date") {
      return [
        ...options.map((option): Item => ({ kind: "option", key: `o:${option.value}`, option, on: on.has(option.value) })),
        { kind: "between", key: "between", on: (current?.values ?? []).some((value) => periodOfValue(value)) },
      ];
    }
    return [
      ...options.map((option): Item => ({ kind: "option", key: `o:${option.value}`, option, on: on.has(option.value) })),
      { kind: "operator", key: "op:is", not: false, label: words.table.isOption, on: !not },
      { kind: "operator", key: "op:not", not: true, label: words.table.isNotOption, on: not },
    ];
  }, [fields, filters, picked, current, query, not]);

  const at = Math.min(hot, Math.max(0, items.length - 1));
  const listId = `${uid}list`;
  const itemId = (index: number) => `${uid}item${index}`;

  const close = () => {
    setOpen(false);
    setPick(null);
    setPendingNot(false);
    setBetween(false);
    setHot(0);
  };

  const show = (field: string | null) => {
    setPick(field);
    setPendingNot(false);
    setBetween(false);
    setHot(0);
    setOpen(true);
    input.current?.focus();
  };

  const toggle = (value: string) => {
    if (!pick) return;
    const have = current?.values ?? [];
    // One stretch of time at a time: picking it is the answer, so the menu closes on it.
    if (picked?.kind === "date") {
      onFiltersChange(withFilter(filters, pick, have.includes(value) ? [] : [value]));
      onQueryChange("");
      return close();
    }
    onFiltersChange(withFilter(filters, pick, have.includes(value) ? have.filter((item) => item !== value) : [...have, value], not));
  };

  const setOperator = (next: boolean) => {
    if (!pick) return;
    if (current) onFiltersChange(withFilter(filters, pick, current.values, next));
    else setPendingNot(next);
  };

  const act = (item: Item) => {
    if (item.kind === "field") {
      onQueryChange("");
      show(item.field.id);
    } else if (item.kind === "value") {
      const had = filters.find((filter) => filter.field === item.field.id);
      const values = item.field.kind === "date" || had?.not ? [item.option.value] : [...(had?.values ?? []), item.option.value];
      onQueryChange("");
      onFiltersChange(withFilter(filters, item.field.id, values));
      close();
    } else if (item.kind === "option") toggle(item.option.value);
    else if (item.kind === "between") setBetween(true);
    else setOperator(item.not);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const count = items.length;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) return setOpen(true);
      if (count) setHot((at + (event.key === "ArrowDown" ? 1 : -1) + count) % count);
    } else if (event.key === "Enter") {
      if (!open || !items[at]) return;
      event.preventDefault();
      act(items[at]);
    } else if (event.key === "Escape") {
      if (!open) return;
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (event.key === "Tab") {
      if (open) close();
    } else if (event.key === "Backspace" && !event.currentTarget.value) {
      // A token being added goes first; then the last applied one.
      if (pick && !current) {
        event.preventDefault();
        setPick(null);
        setHot(0);
      } else if (filters.length) {
        event.preventDefault();
        onFiltersChange(filters.slice(0, -1));
        setPick(null);
        setHot(0);
      }
    }
  };

  const view = views?.find((item) => item.id === viewId) ?? views?.[0];
  const tokens = filters.flatMap((filter) => {
    const field = fields.find((item) => item.id === filter.field);
    return field ? [{ filter, field }] : [];
  });
  const showPending = Boolean(picked && !current);
  // The field menu is 320 wide; a field's values take 202 and grow only as far as their longest label asks.
  const longest = picked ? Math.max(0, ...optionsOf(picked).map((option) => option.label.length)) : 0;
  const menuWidth = between ? 280 : picked ? Math.min(320, Math.max(202, longest * 7.4 + 112)) : 320;

  return (
    <div
      ref={anchor}
      role="search"
      onClick={(event) => {
        // The empty part of the bar is the field.
        if (event.target === event.currentTarget || (event.target as HTMLElement).dataset.slot === "field-area") show(pick);
      }}
      className="table-bar min-w-0 flex-1 cursor-text"
    >
      {views && view ? <ViewMenu views={views} view={view} onViewChange={onViewChange} /> : null}

      <Search aria-hidden className="table-bar-search" />

      <div data-slot="field-area" className="table-bar-field">
        {tokens.map(({ filter, field }) => {
          const names = filter.values.map((value) => nameOf(field, value)).join(", ");
          const lead = leadOf(field, filter.not);
          const text = `${lead} ${names}`;
          return (
            <span key={filter.field} className={cn("inline-flex h-5 max-w-full min-w-0 items-center rounded-md bg-table-key text-table leading-5 text-ink", pick === filter.field && "bg-table-key-edge")}>
              <Tooltip content={text} className="min-w-0">
                <button type="button" onClick={() => show(filter.field)} className="min-w-0 truncate rounded-md pr-1 pl-1.5 text-left outline-none focus-visible:shadow-(--shadow-focus)">
                  {lead} <span className="font-semibold">{names}</span>
                </button>
              </Tooltip>
              <button
                type="button"
                aria-label={words.table.removeFilter(field.label)}
                onClick={() => {
                  onFiltersChange(filters.filter((item) => item.field !== filter.field));
                  if (pick === filter.field) close();
                }}
                className="grid size-5 shrink-0 place-items-center rounded-md text-table-glyph outline-none hover:text-ink focus-visible:shadow-(--shadow-focus)"
              >
                <X aria-hidden strokeWidth={1.75} className="size-3" />
              </button>
            </span>
          );
        })}
        {showPending && picked ? (
          <span className="inline-flex h-5 items-center rounded-md bg-table-key px-1.5 text-table leading-5 text-ink">
            {leadOf(picked, not)}
          </span>
        ) : null}
        <input
          ref={input}
          type="text"
          role="combobox"
          aria-label={placeholder}
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={open && items[at] ? itemId(at) : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          spellCheck={false}
          value={query}
          placeholder={tokens.length || showPending ? undefined : placeholder}
          onChange={(event) => {
            onQueryChange(event.target.value);
            setHot(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className="h-6 min-w-16 flex-1 bg-transparent text-table leading-5 text-ink outline-none placeholder:text-table-head-ink"
        />
      </div>

      {query ? (
        <button
          type="button"
          aria-label={words.table.clearSearch}
          onClick={() => {
            onQueryChange("");
            input.current?.focus();
          }}
          className="table-bar-button"
        >
          <X aria-hidden />
        </button>
      ) : null}
      {actions}

      <FloatingPanel
        anchor={anchor}
        alignTo={input}
        open={open && (items.length > 0 || Boolean(picked))}
        width={menuWidth}
        compact
        onOutside={close}
        id={listId}
        label={picked ? picked.label : words.table.fields}
      >
        {between && picked ? (
          <DateSpanPanel
            value={periodOfValue(current?.values[0] ?? "")}
            onPick={(period) => {
              onFiltersChange(withFilter(filters, picked.id, [spanValue(period)]));
              close();
              input.current?.focus();
              setOpen(false);
            }}
          />
        ) : (
        <div role="listbox" aria-multiselectable={picked && picked.kind !== "date" ? true : undefined} className="flex min-h-0 flex-col">
          {picked?.kind === "date" ? <SpanMenu items={items} at={at} itemId={itemId} onHot={setHot} onAct={act} /> : picked ? <ValueMenu items={items} at={at} itemId={itemId} onHot={setHot} onAct={act} /> : <FieldMenu items={items} at={at} itemId={itemId} onHot={setHot} onAct={act} />}
        </div>
        )}
      </FloatingPanel>
    </div>
  );
}

function FieldMenu({ items, at, itemId, onHot, onAct }: { items: Item[]; at: number; itemId: (index: number) => string; onHot: (index: number) => void; onAct: (item: Item) => void }) {
  if (!items.length) return <p className="px-2 py-1.5 text-table text-ink-secondary">{words.table.noField}</p>;
  return (
    <div className="min-h-0 overflow-y-auto">
      {items.map((item, index) =>
        item.kind === "field" ? (
          <div
            key={item.key}
            id={itemId(index)}
            role="option"
            aria-selected={index === at}
            data-active={index === at || undefined}
            onMouseMove={() => onHot(index)}
            onClick={() => onAct(item)}
            className="menu-row"
          >
            <span className="min-w-0 flex-1 truncate">{item.field.label}</span>
            {index === at ? <Hint /> : null}
          </div>
        ) : item.kind === "value" ? (
          <div
            key={item.key}
            id={itemId(index)}
            role="option"
            aria-selected={index === at}
            data-active={index === at || undefined}
            onMouseMove={() => onHot(index)}
            onClick={() => onAct(item)}
            className="menu-row"
          >
            <span className="min-w-0 flex-1 truncate">
              <span className="text-ink-secondary">{leadOf(item.field)}</span> {item.option.label}
            </span>
            {item.option.count !== undefined && index !== at ? <span className="text-xs text-ink-secondary tabular-nums">{item.option.count}</span> : null}
            {index === at ? <Hint /> : null}
          </div>
        ) : null,
      )}
    </div>
  );
}

/** A date field's stretches, one at a time, and the way to two days of one's own. */
function SpanMenu({ items, at, itemId, onHot, onAct }: { items: Item[]; at: number; itemId: (index: number) => string; onHot: (index: number) => void; onAct: (item: Item) => void }) {
  return (
    <div className="min-h-0 overflow-y-auto">
      {items.map((item, index) =>
        item.kind === "option" || item.kind === "between" ? (
          <div
            key={item.key}
            id={itemId(index)}
            role="option"
            aria-selected={item.on}
            data-active={index === at || undefined}
            data-current={item.on || undefined}
            onMouseMove={() => onHot(index)}
            onClick={() => onAct(item)}
            className="menu-row px-1.5!"
          >
            <Tick aria-hidden className={cn("menu-icon", !item.on && "opacity-0")} />
            <span className="min-w-0 flex-1 truncate">{item.kind === "option" ? item.option.label : words.table.dates.between}</span>
            {item.kind === "option" && item.option.count !== undefined && index !== at ? <span className="text-xs text-ink-secondary tabular-nums">{item.option.count}</span> : null}
            {item.kind === "between" && index !== at ? <ChevronRight aria-hidden className="menu-icon" /> : null}
            {index === at ? <Hint /> : null}
          </div>
        ) : null,
      )}
    </div>
  );
}

function ValueMenu({ items, at, itemId, onHot, onAct }: { items: Item[]; at: number; itemId: (index: number) => string; onHot: (index: number) => void; onAct: (item: Item) => void }) {
  const options = items.filter((item) => item.kind === "option");
  return (
    <>
      <div className="min-h-0 overflow-y-auto">
        {options.length ? (
          items.map((item, index) =>
            item.kind === "option" ? (
              <div
                key={item.key}
                id={itemId(index)}
                role="option"
                aria-selected={item.on}
                data-active={index === at || undefined}
                onMouseMove={() => onHot(index)}
                onClick={() => onAct(item)}
                className="menu-row px-1.5!"
              >
                <Checkbox size="sm" checked={item.on} tabIndex={-1} aria-hidden className="pointer-events-none" onCheckedChange={() => {}} />
                <span className="min-w-0 flex-1 truncate">{item.option.label}</span>
                {item.option.count !== undefined && index !== at ? <span className="text-xs text-ink-secondary tabular-nums">{item.option.count}</span> : null}
                {index === at ? <Hint /> : null}
              </div>
            ) : null,
          )
        ) : (
          <p className="px-2 py-1.5 text-table text-ink-secondary">{words.table.noValue}</p>
        )}
      </div>
      <div role="separator" className="menu-rule" />
      <div role="group" aria-label={words.table.operator} className="shrink-0">
        {items.map((item, index) =>
          item.kind === "operator" ? (
            <div
              key={item.key}
              id={itemId(index)}
              role="option"
              aria-selected={item.on}
              data-active={index === at || undefined}
              data-current={item.on || undefined}
              onMouseMove={() => onHot(index)}
              onClick={() => onAct(item)}
              className="menu-row px-1.5!"
            >
              <Tick aria-hidden className={cn("menu-icon", !item.on && "opacity-0")} />
              <span className="min-w-0 flex-1">{item.label}</span>
              {index === at ? <Hint /> : null}
            </div>
          ) : null,
        )}
      </div>
    </>
  );
}
