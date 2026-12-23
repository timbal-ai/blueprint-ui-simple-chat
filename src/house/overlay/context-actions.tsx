import { Fragment, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { nextChoice, useListbox } from "@/house/controls/listbox";
import { toast } from "@/house/controls/toast";
import { ChevronLeft, ChevronRight, Tick } from "@/house/icons";
import { words } from "@/house/locale";
import { AnchoredPanel } from "./panel";

export interface ContextAction {
  label: string;
  shortcut?: string;
  disabled?: boolean;
  destructive?: boolean;
  checked?: boolean;
  submenu?: readonly ContextGroup[];
  run?: () => void | Promise<void>;
}
export interface ContextGroup { label?: string; items: readonly ContextAction[] }

export function ContextActions({ label, groups, children }: { label: string; groups: readonly ContextGroup[]; children: ReactNode }) {
  const id = useId();
  const target = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLSpanElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const hold = useRef<{ x: number; y: number; timer: number } | null>(null);
  const [point, setPoint] = useState<{ top: number; left: number; host: HTMLElement }>();
  const [path, setPath] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const text = words.parts.windows.actions;
  const flatten = (items: readonly ContextGroup[]) => items.flatMap(group => group.items);
  const visible = path.reduce((current, index) => flatten(current)[index]?.submenu ?? current, groups);
  const rows = flatten(visible);
  const list = useListbox(id, rows, !!point);
  function cancel() {
    clearTimeout(hold.current?.timer);
    hold.current = null;
  }
  useEffect(() => cancel, []);
  useEffect(() => { if (point) menu.current?.focus({ preventScroll: true }); }, [point]);
  function show(left: number, top: number) {
    cancel();
    target.current?.focus({ preventScroll: true });
    setPoint({ left, top, host: target.current?.closest("dialog") ?? document.body });
    setPath([]);
    list.setIndex(nextChoice(flatten(groups), -1, "Home"));
  }
  function close() {
    setPoint(undefined);
    target.current?.focus({ preventScroll: true });
  }
  function back() {
    list.setIndex(path.at(-1) ?? -1);
    setPath(path.slice(0, -1));
    menu.current?.focus();
  }
  async function choose(item?: ContextAction) {
    if (!item || item.disabled || busy) return;
    if (item.submenu) {
      setPath([...path, rows.indexOf(item)]);
      list.setIndex(nextChoice(flatten(item.submenu), -1, "Home"));
      return;
    }
    setBusy(true);
    try {
      await item.run?.();
      if (item.checked === undefined) close();
    } catch { toast.error(text.failed); }
    finally { setBusy(false); }
  }
  return (
    <>
      <div ref={target} tabIndex={0} role="group" aria-label={label} aria-haspopup="menu" aria-expanded={!!point}
        className="select-none rounded-2xl focus-visible:outline-brand"
        onContextMenu={event => { event.preventDefault(); show(event.clientX, event.clientY); }}
        onPointerDown={event => {
          if (event.pointerType !== "touch" || !event.isPrimary) return;
          const { clientX: x, clientY: y } = event;
          hold.current = { x, y, timer: window.setTimeout(() => show(x, y), 500) };
        }}
        onPointerMove={event => {
          const start = hold.current;
          if (start && Math.hypot(start.x - event.clientX, start.y - event.clientY) > 9) cancel();
        }}
        onPointerUp={cancel} onPointerCancel={cancel} onPointerLeave={cancel}
        onKeyDown={event => {
          if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10") || event.key === "Enter") {
            event.preventDefault();
            const rect = event.currentTarget.getBoundingClientRect();
            show(rect.left, rect.bottom);
          }
        }}>{children}</div>
      {point && createPortal(<span ref={anchor} className="pointer-events-none fixed size-0" style={{ top: point.top, left: point.left }} />, point.host)}
      <AnchoredPanel key={point?.host.tagName} label={label} anchor={anchor} open={!!point} close={close} width={232}>
        <div ref={menu} role="menu" aria-label={label} tabIndex={-1} className="menu-list" aria-busy={busy}
          aria-activedescendant={list.active} onKeyDown={event => {
            const key = event.key;
            if (key === "Tab") { close(); return; }
            if (event.target !== event.currentTarget && (key === "Enter" || key === " ")) return;
            if ((key === "ArrowLeft" || key === "Escape") && path.length) back();
            else if (key === "Enter" || key === " " || (key === "ArrowRight" && rows[list.index]?.submenu)) void choose(rows[list.index]);
            else if (["Home", "End", "ArrowUp", "ArrowDown"].includes(key) || key.length === 1) list.move(key, true);
            else return;
            event.preventDefault();
          }}>
          {!!path.length && <button role="menuitem" className="menu-row" type="button" onClick={back}><ChevronLeft />{text.back}</button>}
          {visible.map((group, i) => (
            <Fragment key={i}>
              {i > 0 && <div className="menu-rule" />}
              {group.label && <div className="menu-label">{group.label}</div>}
              {group.items.map(item => {
                const index = rows.indexOf(item);
                return <div key={index} id={`${id}-${index}`} role={item.checked === undefined ? "menuitem" : "menuitemcheckbox"}
                  aria-checked={item.checked} aria-disabled={item.disabled} aria-haspopup={item.submenu && "menu"}
                  data-destructive={item.destructive || undefined} data-active={index === list.index || undefined}
                  className="menu-row" onPointerMove={() => { if (!item.disabled) list.setIndex(index); }} onClick={() => void choose(item)}>
                  <span className="flex-1 wrap-anywhere">{item.label}</span>
                  {item.checked && <Tick />}{item.submenu && <ChevronRight />}{item.shortcut && <kbd className="window-key">{item.shortcut}</kbd>}
                </div>;
              })}
            </Fragment>
          ))}
          {!rows.length && <div className="menu-label">{words.controls.empty}</div>}
        </div>
      </AnchoredPanel>
    </>
  );
}
