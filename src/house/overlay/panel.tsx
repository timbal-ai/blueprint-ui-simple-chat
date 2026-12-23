import { motion, useReducedMotion } from "motion/react";
import { useRef, type ReactNode, type RefObject } from "react";
import { useFocusTrap } from "@/house/controls/focus-trap";
import { ModalClose } from "@/house/controls/modal-close";
import { FloatingPanel } from "@/house/menu/floating-panel";
import { EASE_SMOOTH_OUT } from "@/lib/motion";
import { useMediaQuery } from "@/lib/use-media-query";
import "@/styles/action-drawer.css";
import "@/styles/overlay.css";

interface PanelProps {
  anchor: RefObject<HTMLElement | null>;
  open: boolean;
  close: () => void;
  label: string;
  children: ReactNode;
  width?: number;
}

export function AnchoredPanel(props: PanelProps) {
  const phone = useMediaQuery("(max-width: 639px)");
  const body = useRef<HTMLDivElement>(null);
  const { anchor, open, label, close, children, width } = props;
  if (phone) return open ? <Drawer {...props} /> : null;
  return (
    <FloatingPanel anchor={anchor} open={open} width={width} label={label} onOutside={() => {
      // Select lists live in their own portal. Let the first outside press dismiss that list.
      if (!body.current?.querySelector('[role=combobox][aria-expanded=true]')) close();
    }}>
      <div ref={body} className="min-h-0 overflow-y-auto overscroll-contain" onKeyDown={event => {
        if (event.key === "Escape" && !event.defaultPrevented) {
          event.preventDefault();
          close();
        }
      }}>{children}</div>
    </FloatingPanel>
  );
}

function Drawer({ label, close, children }: PanelProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  useFocusTrap(ref, close);
  return (
    <dialog className="modal-window" aria-label={label} onCancel={event => { event.preventDefault(); close(); }}>
      <div className="flex h-full flex-col justify-end bg-scrim" onClick={event => { if (event.target === event.currentTarget) close(); }}>
        <motion.div ref={ref} tabIndex={-1} className="action-drawer window-drawer flex flex-col bg-card text-ink outline-none"
          initial={{ y: reduce ? 0 : "100%" }} animate={{ y: 0 }} transition={{ duration: 0.2, ease: EASE_SMOOTH_OUT }}>
          <div className="flex items-center justify-between px-4 py-2 text-heading font-medium">
            {label}<ModalClose dismiss={close} />
          </div>
          <div className="min-h-0 overflow-y-auto px-2 pb-3">{children}</div>
        </motion.div>
      </div>
    </dialog>
  );
}
