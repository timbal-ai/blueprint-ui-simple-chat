import { motion, useReducedMotion } from "motion/react";
import { useId, useLayoutEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { num } from "@/house/format";
import { Check, FieldChevron } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { nextChoice, useListbox } from "./listbox";
import { useTabFit } from "./tab-fit";
import { useAnchor } from "./use-anchor";

export interface OverflowTab {
  value: string;
  label: string;
  count?: number | string;
  disabled?: boolean;
  icon?: ReactNode;
  content?: ReactNode;
}

export interface TabsOverflowProps {
  items: readonly OverflowTab[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  label?: string;
  moreLabel?: string;
  className?: string;
}

function TabFace({ item, more, open }: { item: OverflowTab; more?: boolean; open?: boolean }) {
  return (
    <span className="tab-face flex h-8 min-w-0 items-center gap-1.5 rounded-lg px-2.5 text-sm leading-5 font-medium">
      {item.icon && <span aria-hidden className="shrink-0 [&_svg]:size-4">{item.icon}</span>}
      <span className="truncate">{item.label}</span>
      {item.count != null && (
        <span className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-current/10 px-1.5 text-xs leading-normal tabular-nums">
          {typeof item.count === "number" ? num(item.count) : item.count}
        </span>
      )}
      {more && <FieldChevron aria-hidden className={cn("size-4 shrink-0", open && "rotate-180")} />}
    </span>
  );
}

/** Sections that remain reachable when there is only room for one button. */
export function TabsOverflow({ items, value, defaultValue, onValueChange, label, moreLabel = words.tabOverflow.more, className }: TabsOverflowProps) {
  const id = useId();
  const reduce = useReducedMotion();
  const [local, setLocal] = useState(defaultValue);
  const [expanded, setExpanded] = useState(false);
  const match = items.findIndex((item) => item.value === (value ?? local) && !item.disabled);
  const selected = match < 0 ? nextChoice(items, -1, "Home") : match;
  const { strip, ruler, count } = useTabFit(selected, items.length);
  const visible = items.slice(0, count);
  const hidden = items.slice(count);
  const folded = selected >= count;
  const more = { value: "", label: moreLabel };
  const active = items[selected];
  const name = words.tabOverflow.label(moreLabel, folded ? active?.label : undefined);
  const open = expanded && hidden.length > 0;
  if (expanded && !open) setExpanded(false);
  const anchor = useAnchor(open, () => setExpanded(false), "right", 232, 8);
  const list = useListbox(id, hidden, open);
  const popupIndex = list.index;
  const popup = anchor.popup;
  useLayoutEffect(() => {
    if (open) popup.current?.querySelectorAll("button")[popupIndex]?.focus({ preventScroll: true });
  }, [open, popupIndex, popup, anchor.host]);

  function choose(item: OverflowTab) {
    if (item.disabled || active === item) return;
    if (value === undefined) setLocal(item.value);
    onValueChange?.(item.value);
  }

  function show(end = false) {
    list.setIndex(folded ? selected - count : nextChoice(hidden, -1, end ? "End" : "Home"));
    setExpanded(true);
  }

  function close() {
    setExpanded(false);
    anchor.trigger.current?.focus({ preventScroll: true });
  }

  function moveTab(event: KeyboardEvent, index: number) {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const stops = hidden.length ? [...visible, more] : visible;
    const next = nextChoice(stops, index, event.key, true);
    if (next < 0) return;
    strip.current?.querySelectorAll("button")[next]?.focus();
    if (next < count) choose(stops[next]);
  }

  function moveMenu(event: KeyboardEvent) {
    const { key } = event;
    if (key === "Tab") { close(); return; }
    if (key === "Escape") {
      event.stopPropagation();
      close();
    } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(key) ||
      (key.length === 1 && key !== " " && !event.metaKey && !event.ctrlKey && !event.altKey)) list.move(key, true);
    else return;
    event.preventDefault();
  }

  if (!items.length) return null;
  const underline = (
    <motion.span aria-hidden layoutId={reduce ? undefined : `${id}-underline`} transition={{ type: "spring", stiffness: 420, damping: 34 }}
      className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-ink" />
  );
  const button = "relative flex h-10 min-w-0 items-start pt-0.5 outline-none disabled:opacity-50";
  return (
    <div className={cn("min-w-0", className)}>
      <div className="relative">
        <div aria-hidden className="invisible absolute inset-0 overflow-hidden">
          <div ref={ruler} className="flex w-max">
            {items.map((item) => <TabFace key={item.value} item={item} />)}
            <TabFace item={more} />
            <TabFace item={more} more />
          </div>
        </div>
        <div ref={strip} role="tablist" aria-label={label} className="overflow-tabs flex gap-1">
          {visible.map((item, i) => (
            <button role="tab" type="button" key={item.value} id={`${id}-tab-${i}`} aria-selected={selected === i} disabled={item.disabled}
              aria-controls={item.content != null && selected === i ? `${id}-content` : undefined} tabIndex={selected === i ? 0 : -1}
              className={button} onClick={() => choose(item)} onKeyDown={(event) => moveTab(event, i)}>
              <TabFace item={item} />
              {selected === i && underline}
            </button>
          ))}
          {!!hidden.length && (
            <button ref={anchor.trigger} id={`${id}-more`} type="button" aria-label={name} aria-haspopup="menu"
              aria-controls={open ? `${id}-menu` : undefined} aria-expanded={open} tabIndex={folded || selected < 0 ? 0 : -1}
              className={button} data-selected={folded || undefined}
              onClick={() => open ? close() : show()}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                  event.preventDefault();
                  show(event.key === "ArrowUp");
                } else moveTab(event, count);
              }}>
              <TabFace item={folded ? active : more} more open={open} />
              {folded && underline}
            </button>
          )}
        </div>
        {anchor.mounted && createPortal(
          <div ref={popup} id={`${id}-menu`} inert={!open} role="menu" aria-label={name}
            style={{ ...anchor.style, left: typeof anchor.style.left === "number" ? Math.ceil(anchor.style.left) : undefined }}
            data-side={anchor.side} data-state={anchor.state} onKeyDown={moveMenu}
            className="overflow-tabs-menu menu-pop z-50 overflow-y-auto rounded-2xl bg-(--popover) p-1.5 shadow-(--shadow-surface)">
            {hidden.map((item, i) => (
              <button key={item.value} id={`${id}-${i}`} type="button" role="menuitemradio" aria-checked={item === active}
                disabled={item.disabled} tabIndex={i === popupIndex ? 0 : -1}
                onPointerMove={() => { if (!item.disabled) list.setIndex(i); }} onClick={() => { close(); choose(item); }}
                className="flex h-9 w-full items-center gap-2 rounded-lg px-2.5 text-left text-sm leading-5 text-ink outline-none disabled:opacity-50">
                {item.icon}
                <span className="flex-1 truncate">{item.label}</span>
                {item.count != null && <span className="text-xs leading-normal text-ink-secondary">{typeof item.count === "number" ? num(item.count) : item.count}</span>}
                <span aria-hidden className="size-4 shrink-0">{item === active && <Check className="size-4" />}</span>
              </button>
            ))}
          </div>, anchor.host ?? document.body,
        )}
      </div>
      {active?.content != null && (
        <div id={`${id}-content`} role="tabpanel" aria-labelledby={folded ? `${id}-more` : `${id}-tab-${selected}`} className="mt-4">
          {active.content}
        </div>
      )}
    </div>
  );
}
