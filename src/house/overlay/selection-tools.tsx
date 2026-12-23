import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useAnchor } from "@/house/controls/use-anchor";
import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";
import "@/styles/overlay.css";

export interface TextSpan { start: number; end: number; text: string }
type PositionedSpan = TextSpan & { rect: DOMRect; host: HTMLElement };
export interface SelectionAction {
  label: string;
  icon?: ReactNode;
  apply: (selection: TextSpan) => void | Promise<void>;
}

export function SelectionTools({ children, actions }: { children: ReactNode; actions: readonly SelectionAction[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [span, setSpan] = useState<PositionedSpan>();
  useEffect(() => {
    function update() {
      const content = root.current;
      const selection = window.getSelection();
      const range = selection?.rangeCount && selection.getRangeAt(0);
      if (!content || !range || !content.contains(range.commonAncestorContainer) || !range.toString().trim()) {
        setSpan(undefined);
        return;
      }
      const before = document.createRange();
      before.selectNodeContents(content);
      before.setEnd(range.startContainer, range.startOffset);
      const start = before.toString().length;
      const text = range.toString();
      const rect = range.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return setSpan(undefined);
      setSpan({ start, end: start + text.length, text, rect, host: content.closest("dialog") ?? document.body });
    }
    document.addEventListener("selectionchange", update);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      document.removeEventListener("selectionchange", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, []);
  return <>
    <div ref={root} tabIndex={0} aria-keyshortcuts="Control+a" onKeyDown={event => {
      if ((event.metaKey || event.ctrlKey) && event.key === "a") {
        event.preventDefault();
        window.getSelection()?.selectAllChildren(event.currentTarget);
      }
    }}>{children}</div>
    {span && actions.length > 0 && <Tools key={`${span.rect.x}:${span.rect.y}:${span.rect.width}`} actions={actions} span={span}
      close={(restore = true) => { setSpan(undefined); if (restore) root.current?.focus({ preventScroll: true }); }} />}
  </>;
}

function Tools({ span, actions, close }: { span: PositionedSpan; actions: readonly SelectionAction[]; close: (restore?: boolean) => void }) {
  const anchor = useAnchor(true, () => close(false));
  const [busy, setBusy] = useState(false);
  const text = words.parts.windows.actions;
  const { rect } = span;
  const above = rect.top > 84;
  const style = above ? {
    ...anchor.style, top: undefined, bottom: window.innerHeight - rect.top + 6,
    maxHeight: rect.top - 14, transformOrigin: "bottom left",
  } : anchor.style;
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); close(); }
      if (event.altKey && event.key === "F10") {
        event.preventDefault();
        anchor.popup.current?.querySelector("button")?.focus();
      }
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [anchor.popup, close]);
  async function run(action: SelectionAction) {
    if (busy) return;
    setBusy(true);
    try {
      await action.apply({ start: span.start, end: span.end, text: span.text });
      window.getSelection()?.removeAllRanges();
      close();
    } catch { toast.error(text.failed); }
    finally { setBusy(false); }
  }
  return <>
    {createPortal(<button type="button" aria-hidden tabIndex={-1} ref={anchor.trigger} className="pointer-events-none fixed invisible size-0"
      style={{ left: rect.left + Math.max(0, (rect.width - 200) / 2), top: Math.min(rect.bottom, window.innerHeight - 90) }} />, span.host)}
    {createPortal(<div ref={anchor.popup} style={style} role="toolbar" aria-label={text.selection}
      className="menu-card menu-pop window-tools z-50" data-state={anchor.state} data-side={above ? "top" : anchor.side}
      onMouseDown={event => event.preventDefault()} onKeyDown={event => {
        if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
        event.preventDefault();
        const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
        const index = buttons.indexOf(event.target as HTMLButtonElement);
        buttons[(index + (event.key === "ArrowLeft" ? -1 : 1) + buttons.length) % buttons.length]?.focus();
      }}>
      {actions.map(action => <button key={action.label} type="button" className="menu-row" aria-label={action.label}
        aria-disabled={busy} onClick={() => void run(action)}>{action.icon ?? action.label}</button>)}
    </div>, anchor.host ?? document.body)}
  </>;
}
