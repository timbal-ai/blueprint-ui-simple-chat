import { Fragment, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { Search, Tick } from "@/house/icons";
import { GlyphButton } from "./glyph-button";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { nextChoice, useListbox } from "./listbox";
import { useAnchor } from "./use-anchor";

interface Action {
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  disabled?: boolean;
  destructive?: boolean;
  checkbox?: boolean;
  onSelect?: () => void;
}

export interface DropdownMenuGroup {
  label?: string;
  items: readonly Action[];
}

export interface DropdownMenuProps {
  trigger: ReactNode;
  triggerLabel?: string;
  /** For a glyph-only trigger, the tooltip and accessible name. */
  glyphLabel?: string;
  triggerClassName?: string;
  className?: string;
  align?: "start" | "end";
  width?: number;
  groups: readonly DropdownMenuGroup[];
  header?: ReactNode;
  footer?: ReactNode;
  search?: string;
  emptyLabel?: string;
  value?: readonly string[];
  onValueChange?: (value: string[]) => void;
}

export function DropdownMenu({
  trigger, triggerLabel, glyphLabel, triggerClassName, className, groups, header, footer, search,
  align, width = 240, emptyLabel = words.controls.empty, value = [], onValueChange,
}: DropdownMenuProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const anchor = useAnchor(open, () => setOpen(false), align === "end" ? "right" : "left", width);
  const term = query.trim().toLocaleLowerCase();
  const visible = groups.map(({ label, items }) => ({
    label, items: items.filter((item) => item.label.toLocaleLowerCase().includes(term)),
  })).filter((group) => group.items.length);
  const rows = visible.flatMap((group) => group.items);
  const positions = new Map(rows.map((row, index) => [row, index]));
  const list = useListbox(id, rows, open);

  useLayoutEffect(() => {
    if (open) (input.current ?? menu.current)?.focus({ preventScroll: true });
  }, [open, anchor.host]);

  function show(key?: string) {
    setQuery("");
    const items = groups.flatMap((group) => group.items);
    list.setIndex(key ? nextChoice(items, -1, key === "ArrowUp" ? "End" : "Home") : -1);
    setOpen(true);
  }

  function close() {
    setOpen(false);
    anchor.trigger.current?.focus({ preventScroll: true });
  }

  function dispatch(item: Action | undefined) {
    if (!item || item.disabled) return;
    if (item.checkbox) {
      onValueChange?.(value.includes(item.id) ? value.filter((id) => id !== item.id) : [...value, item.id]);
    } else close();
    item.onSelect?.();
  }

  function keyDown(event: KeyboardEvent) {
    const { key } = event;
    if (key === "Tab") {
      // A footer may contain a real action: keep it in the tab sequence.
      if (!event.shiftKey && footer && (event.target === input.current || event.target === menu.current)
        && anchor.popup.current?.querySelector("button:enabled,a[href]")) return;
      if (event.shiftKey && event.target !== input.current && event.target !== menu.current) {
        event.preventDefault();
        (input.current ?? menu.current)?.focus();
        return;
      }
      close();
      return;
    }
    if (key === "Escape") {
      event.stopPropagation();
      close();
    } else if (event.target !== input.current && event.target !== menu.current) return;
    else if (key === "Enter" || (!search && key === " ")) dispatch(rows[list.index]);
    else if (key === "ArrowUp" || key === "ArrowDown" || (!search && (key === "Home" || key === "End"))) list.move(key, true);
    else if (!search && key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) list.move(key);
    else return;
    event.preventDefault();
  }

  function renderItem(item: Action) {
    const index = positions.get(item)!;
    const checked = item.checkbox ? value.includes(item.id) : undefined;
    return (
      <div key={item.id} id={`${id}-${index}`} role={item.checkbox ? "menuitemcheckbox" : "menuitem"}
        aria-disabled={item.disabled} aria-checked={checked} data-active={index === list.index || undefined}
        className="menu-row" onMouseDown={(event) => event.preventDefault()}
        onPointerMove={() => { if (!item.disabled) list.setIndex(index); }} onClick={() => dispatch(item)}>
        {item.checkbox && <span aria-hidden className="size-4 shrink-0">{checked && <Tick />}</span>}
        {item.icon && <span aria-hidden className="shrink-0">{item.icon}</span>}
        <span className="menu-text">
          <span className="truncate">{item.label}</span>
          {item.description && <span className="menu-sub">{item.description}</span>}
        </span>
      </div>
    );
  }

  const triggerProps = {
    ref: anchor.trigger, id: `${id}-button`, "aria-haspopup": "menu" as const,
    "aria-expanded": open, "aria-controls": open ? id : undefined,
    onClick: (event: { detail: number }) => open ? close() : show(event.detail === 0 ? "Home" : undefined),
    onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        show(event.key);
      }
    },
  };
  return (
    <div className={cn("inline-flex", className)}>
      {glyphLabel ? <GlyphButton {...triggerProps} label={glyphLabel} className={triggerClassName}>{trigger}</GlyphButton> :
      <button type="button" aria-label={triggerLabel} {...triggerProps}
        data-action-face={triggerClassName ? undefined : "menu"}
        className={triggerClassName ?? "choice-menu inline-flex h-9 items-center gap-1.5 bg-(--btn-raised-bg) px-3 text-body font-medium outline-none"}
        >
        {trigger}
      </button>}
      {anchor.mounted && createPortal(
        <div ref={anchor.popup} style={anchor.style} className={cn("menu-card menu-pop choice-actions z-50", className === "action-menu" && "action-menu")}
          data-state={anchor.state} data-side={anchor.side} inert={!open} onKeyDown={keyDown}>
          {header}
          {search && (
            <label className="choice-search">
              <Search aria-hidden className="size-4 shrink-0" />
              <input ref={input} role="combobox" aria-label={search} placeholder={search} aria-expanded={open}
                aria-haspopup="menu" aria-controls={id} aria-activedescendant={list.active} value={query}
                onChange={(event) => {
                  const next = event.target.value;
                  setQuery(next);
                  const match = groups.flatMap((group) => group.items).filter((item) => item.label.toLocaleLowerCase().includes(next.trim().toLocaleLowerCase()));
                  list.setIndex(nextChoice(match, -1, "Home"));
                }} />
            </label>
          )}
          <div ref={menu} tabIndex={-1} id={id} role="menu" aria-labelledby={`${id}-button`}
            aria-activedescendant={search ? undefined : list.active} className="menu-list">
            {visible.map((group, index) => (
              <Fragment key={group.items[0].id}>
                {index > 0 && <div role="separator" className="menu-rule" />}
                <div role="group" aria-label={group.label} className="flex shrink-0 flex-col gap-(--menu-row-space)">
                  {group.label && <div className="menu-label">{group.label}</div>}
                  {group.items.map(renderItem)}
                </div>
              </Fragment>
            ))}
            {!rows.length && <p role="status" className="choice-empty px-2.5 py-2 text-sm text-(--menu-ink-secondary)">{emptyLabel}</p>}
          </div>
          {footer && <><div className="menu-rule" />{footer}</>}
        </div>, anchor.host ?? document.body,
      )}
    </div>
  );
}
