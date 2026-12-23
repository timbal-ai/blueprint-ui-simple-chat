import { AnimatePresence, motion, useDragControls, useIsPresent, useReducedMotion } from "motion/react";
import { useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { useFocusTrap } from "@/house/controls/focus-trap";
import { ModalClose } from "@/house/controls/modal-close";
import { MoreHorizontal } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import "@/styles/action-drawer.css";

export interface DrawerAct {
  id: string;
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
  destructive?: boolean;
  disabled?: boolean;
  loading?: boolean;
}

export interface DrawerActGroup {
  label?: string;
  acts: DrawerAct[];
}

/**
 * A page's acts on a phone: one «…» in the header, and a drawer that rises from
 * the foot of the screen, under the thumb, with every act on a row of its own.
 * It closes by dragging it down, on the scrim, with its cross or with Escape,
 * and hands focus back to the button. For acts only: a record opens its route.
 */
export function ActionDrawer({ groups, label = words.actions.more, triggerClassName }: { groups: DrawerActGroup[]; label?: string; triggerClassName?: string }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const run = (act: DrawerAct) => {
    // Focus goes back first, so a confirmation the act opens knows where to return it.
    trigger.current?.focus({ preventScroll: true });
    setOpen(false);
    act.onSelect();
  };
  return (
    <>
      <button ref={trigger} type="button" aria-label={label} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)} className={triggerClassName}>
        <MoreHorizontal aria-hidden />
      </button>
      {typeof document === "undefined"
        ? null
        : createPortal(<AnimatePresence>{open ? <DrawerPanel groups={groups} label={label} onRun={run} onClose={() => setOpen(false)} /> : null}</AnimatePresence>, document.body)}
    </>
  );
}

function DrawerPanel({ groups, label, onRun, onClose }: { groups: DrawerActGroup[]; label: string; onRun: (act: DrawerAct) => void; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  const visible = useIsPresent();
  const reduce = useReducedMotion();
  const drag = useDragControls();
  const dismiss = () => {
    if (visible) onClose();
  };
  useFocusTrap(panel, dismiss);

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end overflow-hidden">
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
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        tabIndex={-1}
        className="action-drawer relative flex flex-col bg-card text-ink outline-none"
        drag="y"
        dragControls={drag}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 1 }}
        dragMomentum={false}
        onDragEnd={(_, { offset, velocity }) => {
          const height = panel.current?.clientHeight ?? 320;
          if (offset.y > height / 3 || (offset.y > 24 && velocity.y > 500)) dismiss();
        }}
        initial={{ y: reduce ? 0 : "100%" }}
        animate={{ y: 0 }}
        exit={{ y: reduce ? 0 : "100%", transition: reduce ? { duration: 0 } : { type: "spring", stiffness: 390, damping: 41 } }}
        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 40 }}
      >
        <div
          className="action-drawer-head shrink-0 touch-none"
          onPointerDown={(event) => {
            if (visible && event.isPrimary && !(event.target as Element).closest("button")) drag.start(event);
          }}
        >
          <span aria-hidden className="action-drawer-grip" />
          <div className="flex items-center justify-between gap-3">
            <h2 id={id} className="min-w-0 truncate text-heading font-medium">{label}</h2>
            <ModalClose dismiss={dismiss} />
          </div>
        </div>
        <div className="action-drawer-body min-h-0 overflow-y-auto overscroll-contain">
          {groups.map((group, index) => (
            <div key={group.label ?? index} role="group" aria-label={group.label} className="action-drawer-group">
              {group.label ? <p aria-hidden className="px-3 pt-1 pb-1.5 text-xs text-ink-secondary">{group.label}</p> : null}
              {group.acts.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  disabled={act.disabled || act.loading || !visible}
                  onClick={() => onRun(act)}
                  className={cn("action-drawer-row", act.destructive && "text-destructive")}
                >
                  {act.icon ? <span aria-hidden className="action-drawer-glyph">{act.icon}</span> : null}
                  <span className="min-w-0 flex-1 truncate text-left">{act.label}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
