import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useFocusTrap } from "@/house/controls/focus-trap";
import { ModalClose } from "@/house/controls/modal-close";
import { EASE_SMOOTH_OUT } from "@/lib/motion";
import { useMediaQuery } from "@/lib/use-media-query";
import { FloatingPanel } from "./floating-panel";
import "@/styles/action-drawer.css";
import "@/styles/launch-menu.css";

type Body = { label: string; children: ReactNode; close: () => void };

function Drawer({ label, children, close }: Body) {
  const panel = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useFocusTrap(panel, close);
  useLayoutEffect(() => {
    panel.current?.querySelector<HTMLElement>(".action-drawer-body :is(input,.launch-row)")?.focus({ preventScroll: true });
  }, []);
  return <div className="fixed inset-0 z-50 flex flex-col justify-end bg-scrim" onClick={e => {
    if (e.target === e.currentTarget) close();
  }}>
    <motion.div role="dialog" aria-label={label} aria-modal="true" tabIndex={-1} ref={panel}
      initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
      transition={{ duration: reduced ? 0 : 0.2, ease: EASE_SMOOTH_OUT }}
      className="action-drawer flex flex-col bg-card outline-none">
      <div className="action-drawer-head flex items-center justify-between">
        <span className="text-heading font-medium">{label}</span>
        <ModalClose dismiss={close} />
      </div>
      <div className="action-drawer-body min-h-0 overflow-y-auto">{children}</div>
    </motion.div>
  </div>;
}

export function LaunchMenu({ label, trigger, children, round = false }: {
  label: string; trigger: ReactNode; round?: boolean; children: (close: () => void) => ReactNode;
}) {
  const phone = useMediaQuery("(max-width: 639.98px)");
  const anchor = useRef<HTMLButtonElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  useLayoutEffect(() => {
    if (open && !phone) popup.current?.querySelector<HTMLElement>("input,.launch-row")?.focus({ preventScroll: true });
  }, [open, phone]);
  function close() {
    setOpen(false);
    anchor.current?.focus({ preventScroll: true });
  }
  return <>
    <button ref={anchor} type="button" aria-label={label} aria-expanded={open} aria-haspopup={phone ? "dialog" : undefined}
      className={round ? "launch-round" : "launch-trigger"} onClick={() => setOpen(!open)}
      onKeyDown={e => {
        if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); }
        if (e.key === "Escape") close();
      }}>{trigger}</button>
    {phone ? createPortal(<AnimatePresence>{open && <Drawer label={label} close={close}>{children(close)}</Drawer>}</AnimatePresence>,
      anchor.current?.closest("dialog") ?? document.body) :
      <FloatingPanel open={open} anchor={anchor} align={round ? "end" : "start"} width={round ? 208 : 320}
        onOutside={() => setOpen(false)} label={label} className="overflow-y-auto!">
        <div ref={popup} className="p-1" onKeyDown={e => {
          if (e.key === "Escape") { e.stopPropagation(); close(); }
          if (e.key === "Tab") {
            const items = e.currentTarget.querySelectorAll("input,button:enabled,a[href]");
            if (e.target === items[e.shiftKey ? 0 : items.length - 1]) close();
          }
        }}>{children(close)}</div>
      </FloatingPanel>}
  </>;
}
