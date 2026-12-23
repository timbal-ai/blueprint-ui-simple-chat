import { useId, useImperativeHandle, useLayoutEffect, useRef, useState, type KeyboardEvent, type Ref } from "react";

import { num } from "@/house/format";
import { Check, ChevronsUpDown, Plus, Search } from "@/house/icons";
import { Truncated } from "@/house/layout/truncated";
import { matchesWords } from "@/house/list/table-filter";
import { words } from "@/house/locale";
import { FloatingPanel } from "@/house/menu/floating-panel";
import { cn } from "@/lib/utils";
import type { ComboboxOption } from "@/stacks/ui/combobox";
import { Input } from "@/stacks/ui/input";

/** Stable, unique values; put the only available line in label. */
export type PickOption = Pick<ComboboxOption, "value" | "label" | "description" | "keywords">;

/**
 * A field that opens in place: it grows into its own search and choices, and
 * closes back into the field. The caller owns the
 * selected value and any creation flow. Enter never creates a record.
 */
export function PickOrCreate({
  label,
  placeholder,
  options,
  value,
  onValueChange,
  create,
  disabled,
  error,
  name,
  ref,
  className,
}: {
  label: string;
  placeholder: string;
  options: readonly PickOption[];
  value: string | null;
  onValueChange: (value: string) => void;
  /** Leave out for search only. The footer receives the trimmed search. */
  create?: { label: string; onCreate: (query: string) => void };
  disabled?: boolean;
  error?: string;
  name?: string;
  ref?: Ref<HTMLButtonElement>;
  className?: string;
}) {
  const id = useId();
  const listId = `${id}-list`;
  const trigger = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => trigger.current!, []);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const open = expanded && !disabled;
  const selected = options.find((option) => option.value === value);
  const q = query.trim();
  const matches = q
    ? options.filter((item) => matchesWords([item.label, item.description, ...(item.keywords ?? [])].join(" "), q))
    : options;
  const index = matches[active] ? active : q && matches.length ? 0 : -1;
  const optionId = (i: number) => `${id}-option-${i}`;

  function show(text = "", initial = selected ? options.indexOf(selected) : -1) {
    setQuery(text);
    setActive(initial);
    setExpanded(true);
  }
  function close() {
    setExpanded(false);
    trigger.current?.focus({ preventScroll: true });
  }
  function choose(item: PickOption) {
    close();
    onValueChange(item.value);
  }

  useLayoutEffect(() => {
    if (open) input.current?.focus({ preventScroll: true });
  }, [open]);
  useLayoutEffect(() => {
    if (!open) return;
    const box = list.current;
    const row = box?.children[index] as HTMLElement | undefined;
    if (!box || !row) return;
    if (row.offsetTop < box.scrollTop) box.scrollTop = row.offsetTop;
    else if (row.offsetTop + row.offsetHeight > box.scrollTop + box.clientHeight) {
      box.scrollTop = row.offsetTop + row.offsetHeight - box.clientHeight;
    }
  }, [open, index, query]);

  function onKeyDown(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    const { key, shiftKey } = event;
    const searching = event.target === input.current;
    if (key === "Tab") {
      // The popup is a portal. Exit from the trigger's position in the form.
      if (!create || searching === shiftKey) close();
      return;
    }
    if (key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    if (!searching) return;
    const last = matches.length - 1;
    if (key === "ArrowDown") setActive(Math.min(index + 1, last));
    else if (key === "ArrowUp") setActive(index < 0 ? last : Math.max(0, index - 1));
    else if (key === "PageDown" || (!query && key === "End")) setActive(last);
    else if (key === "PageUp" || (!query && key === "Home")) setActive(last < 0 ? -1 : 0);
    else if (key === "Enter") {
      if (matches[index]) choose(matches[index]);
    } else return;
    event.preventDefault();
  }

  return (
    <div className={cn("flex min-w-0 flex-col gap-3", className)}>
      <label htmlFor={id} id={`${id}-label`} className="w-fit text-sm font-semibold leading-5 text-ink-strong">{label}</label>
      <button
        type="button"
        id={id}
        ref={trigger}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? `${id}-popup` : undefined}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-invalid={!!error || undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        disabled={disabled}
        className={cn(
          "form-field form-line flex w-full items-center justify-between gap-2 bg-card text-left outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed aria-expanded:opacity-0",
          error ? "shadow-(--shadow-field-invalid)" : "shadow-(--shadow-control)",
        )}
        onClick={() => open ? close() : show()}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            show("", event.key === "ArrowDown" ? 0 : options.length - 1);
          } else if (event.key.length === 1 && event.key !== " " && !event.metaKey && !event.ctrlKey && !event.altKey) {
            event.preventDefault();
            show(event.key, -1);
          }
        }}
      >
        <span id={`${id}-value`} className={cn("min-w-0", selected ? "text-fg" : "text-fg-subtle")}>
          <Truncated text={selected?.label ?? placeholder} />
        </span>
        <ChevronsUpDown aria-hidden strokeWidth={2} className="size-4 shrink-0 text-icon" />
      </button>
      {name && <input type="hidden" name={name} value={value ?? ""} disabled={disabled} />}
      {error && <span id={`${id}-error`} role="alert" className="text-xs text-destructive">{error}</span>}
      <FloatingPanel anchor={trigger} open={open} coverField onOutside={close} className="pick-panel">
        <div
          role="dialog"
          id={`${id}-popup`}
          aria-labelledby={`${id}-label`}
          inert={!open}
          className="relative flex min-h-0 flex-col"
          onKeyDown={onKeyDown}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false);
          }}
        >
          <Input
            ref={input}
            role="combobox"
            aria-label={label}
            aria-controls={listId}
            aria-expanded={open}
            aria-autocomplete="list"
            aria-activedescendant={index >= 0 ? optionId(index) : undefined}
            autoComplete="off"
            spellCheck={false}
            className="pick-search shrink-0"
            leadingIcon={
              <span aria-hidden className="relative text-icon">
                <Search />
                {create && <Plus strokeWidth={2.5} className="absolute top-0 right-0 size-2! bg-(--menu-bg)" />}
              </span>
            }
            // What the field said stays where it was, now as the hint.
            placeholder={selected?.label ?? placeholder}
            value={query}
            onValueChange={(text) => {
              setQuery(text);
              setActive(-1);
              if (list.current) list.current.scrollTop = 0;
            }}
            onMouseDown={(event) => event.stopPropagation()}
          />
          <span aria-hidden className="pick-face">
            <span className={cn("min-w-0 truncate", selected ? "text-fg" : "text-(--form-placeholder)")}>{selected?.label ?? placeholder}</span>
            <ChevronsUpDown strokeWidth={2} className="size-4 shrink-0 text-icon" />
          </span>
          <div ref={list} role="listbox" tabIndex={-1} id={listId} aria-label={label} className="menu-list pick-list relative">
            {matches.map((item, i) => (
              <div
                key={item.value}
                id={optionId(i)}
                role="option"
                aria-selected={item.value === value}
                data-active={i === index || undefined}
                className="menu-row"
                onClick={() => choose(item)}
              >
                <span className="grid min-w-0 flex-1 gap-1.5 wrap-anywhere">
                  <span>{item.label}</span>
                  {item.description && item.description.trim() !== item.label.trim() && (
                    <span className="text-xs leading-4 text-fg-muted">{item.description}</span>
                  )}
                </span>
                {item.value === value && <Check aria-hidden className="size-4 shrink-0" />}
              </div>
            ))}
          </div>
          <span role="status" className={matches.length ? "sr-only" : "overflow-y-auto px-4 py-3 text-fg-muted"}>
            {matches.length ? (q ? `${words.search.results}: ${num(matches.length)}` : "") : words.table.noValue}
          </span>
          {create && (
            <button
              type="button"
              className="menu-row pick-create"
              onClick={() => {
                close();
                create.onCreate(q);
              }}
            >
              <Plus aria-hidden strokeWidth={2.25} className="size-3.5 shrink-0 rounded-full border-current text-icon" />
              {create.label}
            </button>
          )}
        </div>
      </FloatingPanel>
    </div>
  );
}
