import { AnimatePresence, motion, useDragControls, useIsPresent, useReducedMotion } from "motion/react";
import { useId, useRef, type ReactNode } from "react";

import { useFocusTrap } from "./focus-trap";
import { ModalClose } from "./modal-close";

interface SideSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  width?: number;
  meta?: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}

export function SideSheet(props: SideSheetProps) {
  return <AnimatePresence>{props.open && <SheetPanel {...props} />}</AnimatePresence>;
}

function SheetPanel({ title, width = 420, meta, description, footer, children, onOpenChange }: SideSheetProps) {
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  const visible = useIsPresent();
  const reduce = useReducedMotion();
  const drag = useDragControls();
  const dismiss = () => {
    if (visible) onOpenChange(false);
  };
  useFocusTrap(panel, dismiss);

  return (
    <div className="fixed inset-0 z-50 flex justify-end overflow-hidden p-2">
      <motion.div
        aria-hidden
        className="absolute inset-0 touch-none bg-scrim"
        onClick={dismiss}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduce ? 0 : 0.2, ease: "easeOut" }}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        aria-describedby={description ? `${id}-help` : undefined}
        tabIndex={-1}
        ref={panel}
        className="modal-sheet relative flex max-w-full touch-pan-y flex-col overflow-hidden bg-card text-body text-ink outline-none"
        drag="x"
        dragControls={drag}
        dragListener={false}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{ left: 0, right: 1 }}
        dragMomentum={false}
        dragTransition={reduce ? { bounceStiffness: 10000, bounceDamping: 200 } : { bounceStiffness: 460, bounceDamping: 39 }}
        onPointerDown={(event) => {
          if (!visible || event.pointerType !== "touch" || !event.isPrimary) return;
          // A confirmation slider, link or editor owns its own gesture.
          if ((event.target as Element).closest("button, input, textarea, a, [role=slider], [data-slot=side-scroll]")) return;
          drag.start(event);
        }}
        onDragEnd={(_, { offset, velocity }) => {
          const distance = panel.current?.clientWidth ?? width;
          if (offset.x > Math.abs(offset.y) && (offset.x > distance / 3 || (offset.x > 32 && velocity.x > 600))) dismiss();
        }}
        style={{ width }}
        initial={{ x: reduce ? 0 : "115%" }}
        animate={{ x: 0 }}
        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 460, damping: 39 }}
        exit={{ x: reduce ? 0 : "115%", transition: reduce ? { duration: 0 } : { type: "spring", stiffness: 390, damping: 41 } }}
      >
        <div className="flex shrink-0 items-start gap-3 border-b border-(--border) px-5 pt-5 pb-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h2 id={id} className="modal-sheet-title truncate font-medium">{title}</h2>
              {meta && <div className="shrink-0">{meta}</div>}
            </div>
            {description && <div id={`${id}-help`} className="mt-0.5 text-ink-secondary">{description}</div>}
          </div>
          <ModalClose dismiss={dismiss} />
        </div>
        <div className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain px-5 py-4">{children}</div>
        {footer && <div className="flex shrink-0 items-center justify-end gap-2 border-t border-(--border) px-5 py-3">{footer}</div>}
      </motion.div>
    </div>
  );
}
