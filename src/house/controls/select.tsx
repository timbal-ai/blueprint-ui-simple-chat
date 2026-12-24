import { useId, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";

import { ChevronDown, FieldArrows, FieldCheck, FieldChevron, Info } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { nextChoice, useListbox } from "./listbox";
import { useAnchor } from "./use-anchor";

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface SelectGroup {
  label: string;
  options: readonly SelectOption[];
}

interface SelectProps {
  options: readonly (SelectOption | SelectGroup)[];
  value: string;
  onValueChange: (value: string) => void;
  label?: string;
  "aria-label"?: string;
  placeholder?: string;
  size?: "sm" | "md";
  /** `pill` is the face of what narrows a view (`.pill`, the period's): `FilterSelect` and nothing in a form. */
  face?: "field" | "pill";
  className?: string;
  disabled?: boolean;
  error?: string;
}

export function Select({ options, value, onValueChange, label, "aria-label": name, placeholder, size, face = "field", className, disabled, error }: SelectProps) {
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const open = expanded && !disabled;
  const anchor = useAnchor(open, () => setExpanded(false), "left", "field");
  const rows = options.flatMap((option) => "options" in option ? option.options : [option]);
  const positions = new Map(rows.map((row, index) => [row.value, index]));
  const selected = positions.get(value) ?? -1;
  const list = useListbox(id, rows, open);
  const small = size === "sm";
  const pill = face === "pill";
  const accessibleName = name ?? label ?? placeholder ?? words.controls.select;

  function show() {
    list.setIndex(selected >= 0 && !rows[selected].disabled ? selected : nextChoice(rows, -1, "Home"));
    setExpanded(true);
  }

  function choose(option: SelectOption | undefined) {
    if (!option || option.disabled) return;
    setExpanded(false);
    anchor.trigger.current?.focus({ preventScroll: true });
    if (option.value !== value) onValueChange(option.value);
  }

  function keyDown(event: KeyboardEvent) {
    const { key } = event;
    if (key === "Tab") {
      setExpanded(false);
      return;
    }
    if (key === "Escape" && open) {
      event.stopPropagation();
      setExpanded(false);
    } else if (key === "Enter" || key === " ") {
      if (open) choose(rows[list.index]);
      else show();
    } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(key)) {
      if (!open) show();
      if (open || key === "Home" || key === "End") list.move(key);
    } else if (open && key.length === 1 && !event.metaKey && !event.altKey && !event.ctrlKey) {
      list.move(key);
    } else return;
    event.preventDefault();
  }

  function renderOption(row: SelectOption) {
    const index = positions.get(row.value)!;
    return (
      <div key={row.value} role="option" id={`${id}-${index}`} aria-selected={index === selected} aria-disabled={row.disabled}
        className="menu-row" data-current={index === selected || undefined} data-active={index === list.index || undefined}
        onPointerMove={() => { if (!row.disabled) list.setIndex(index); }} onClick={() => choose(row)}>
        <span className="menu-text">
          <span>{row.label}</span>
          {row.description && <span className="menu-sub">{row.description}</span>}
        </span>
        <span aria-hidden className="size-4 shrink-0">{index === selected && <FieldCheck />}</span>
      </div>
    );
  }

  return (
    <div className={cn("w-full", className)}>
      {label && <label htmlFor={id} className="field-label">{label}</label>}
      <button ref={anchor.trigger} id={id} type="button" role="combobox" aria-label={accessibleName}
        aria-expanded={open} aria-controls={open ? `${id}-choices` : undefined} aria-activedescendant={list.active}
        aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} disabled={disabled}
        className={pill ? "pill w-full" : cn("choice-trigger flex w-full items-center bg-card text-left text-body outline-none", small ? "h-8 gap-1.5 px-2.5" : "form-field form-line gap-2")}
        onClick={() => open ? setExpanded(false) : show()} onKeyDown={keyDown}>
        <span className={cn("min-w-0 flex-1 truncate", !pill && (selected < 0 ? "text-(--fg-subtle)" : "text-(--fg)"))}>
          {rows[selected]?.label ?? placeholder ?? words.controls.select}
        </span>
        {error && <Info aria-hidden className="size-4 shrink-0 rotate-180 text-(--destructive)" />}
        {pill ? <ChevronDown aria-hidden /> : small ? <FieldChevron aria-hidden className={cn("size-4 shrink-0 text-ink-tertiary", open && "rotate-180")} />
          : <FieldArrows aria-hidden strokeWidth={2} className="size-4 shrink-0 text-(--fg-subtle)" />}
      </button>
      {error && <p id={`${id}-error`} role="alert" className="pt-1.5 text-body text-(--tone-danger-fg)">{error}</p>}
      {anchor.mounted && createPortal(
        <div className="menu-card menu-pop z-50" inert={!open} data-side={anchor.side} data-state={anchor.state}
          ref={anchor.popup} style={anchor.style} onMouseDown={(event) => event.preventDefault()}>
          <div role="listbox" id={`${id}-choices`} aria-label={accessibleName} className="menu-list">
            {options.map((option) => "options" in option ? (
              <div role="group" aria-label={option.label} key={option.label}>
                <div className="menu-label">{option.label}</div>
                {option.options.map(renderOption)}
              </div>
            ) : renderOption(option))}
          </div>
        </div>, anchor.host ?? document.body,
      )}
    </div>
  );
}
