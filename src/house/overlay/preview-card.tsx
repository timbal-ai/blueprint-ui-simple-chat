import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnchoredPanel } from "./panel";

export function PreviewCard({ trigger, label, children }: { trigger: ReactNode; label: string; children: ReactNode }) {
  const anchor = useRef<HTMLButtonElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const timer = useRef<number>(0);
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const returning = useRef(false);
  useEffect(() => () => clearTimeout(timer.current), []);

  function close() {
    clearTimeout(timer.current);
    setOpen(false);
    setPinned(false);
    returning.current = true;
    anchor.current?.focus({ preventScroll: true });
    returning.current = false;
  }
  function delay(show: boolean) {
    clearTimeout(timer.current);
    if (!pinned) timer.current = window.setTimeout(() => setOpen(show), show ? 240 : 180);
  }
  return (
    <span onBlur={event => {
      if (!anchor.current?.contains(event.relatedTarget) && !body.current?.contains(event.relatedTarget)
        && !event.relatedTarget?.closest("dialog")) {
        clearTimeout(timer.current);
        setOpen(false);
        setPinned(false);
      }
    }}>
      <button ref={anchor} type="button" aria-expanded={open} className="min-h-11 font-medium underline decoration-dotted underline-offset-4"
        onPointerEnter={event => { if (event.pointerType === "mouse") delay(true); }}
        onPointerLeave={() => { if (!anchor.current?.matches(":focus-visible")) delay(false); }}
        onFocus={event => { if (!returning.current && event.target.matches(":focus-visible")) delay(true); }}
        onClick={() => {
          if (pinned) return close();
          clearTimeout(timer.current);
          setPinned(true);
          setOpen(true);
        }}
        onKeyDown={event => {
          if (event.key === "Escape") close();
          if (open && (event.key === "ArrowDown" || (event.key === "Tab" && !event.shiftKey))) {
            event.preventDefault();
            body.current?.focus();
          }
        }}>{trigger}</button>
      <AnchoredPanel anchor={anchor} label={label} open={open} close={close}>
        <div ref={body} tabIndex={-1} className="p-3 text-body outline-none"
          onPointerEnter={() => clearTimeout(timer.current)}
          onPointerLeave={() => { if (!body.current?.matches(":focus-within")) delay(false); }}>{children}</div>
      </AnchoredPanel>
    </span>
  );
}
