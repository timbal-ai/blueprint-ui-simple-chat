import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { useId, useRef, useState, type ReactNode } from "react";

import { Loader } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { useFocusTrap } from "./focus-trap";
import { ModalClose } from "./modal-close";

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void | Promise<void>;
  onCancel?: () => void;
  kind?: "standard";
  size?: "sm";
  icon?: null;
}

export function Dialog(props: DialogProps) {
  return <AnimatePresence>{props.open && <Decision {...props} />}</AnimatePresence>;
}

function Decision({ title, description, children, footer, confirmLabel, cancelLabel, onConfirm, onCancel, onOpenChange }: DialogProps) {
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  const visible = useIsPresent();
  const reduce = useReducedMotion();
  const [busy, setBusy] = useState(false);
  useFocusTrap(panel);

  function dismiss() {
    if (busy || !visible) return;
    onCancel?.();
    onOpenChange(false);
  }

  async function confirm() {
    if (busy || !visible) return;
    setBusy(true);
    try {
      await onConfirm?.();
    } catch {
      // The form owns validation and its error. Leave the draft in place.
      setBusy(false);
      return;
    }
    if (panel.current) onOpenChange(false);
    setBusy(false);
  }

  return (
    <dialog
      className="modal-window"
      aria-labelledby={id}
      aria-describedby={description ? `${id}-help` : undefined}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        dismiss();
      }}
    >
      <motion.div
        className="fixed inset-0 bg-(--modal-scrim)"
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reduce ? 0 : 0.2, ease: "easeOut" }}
        exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.15, ease: "easeOut" } }}
      />
      <div
        className="relative flex min-h-full items-center justify-center p-4 sm:p-6"
        onClick={(event) => {
          if (event.target === event.currentTarget) dismiss();
        }}
      >
        <motion.div
          ref={panel}
          tabIndex={-1}
          className="modal-card relative flex w-full flex-col overflow-hidden bg-card outline-none"
          initial={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduce ? 0 : 0.16, ease: "easeOut" }}
          exit={{ opacity: 0, scale: reduce ? 1 : 0.96, transition: { duration: reduce ? 0 : 0.15, ease: "easeIn" } }}
        >
          <div className={cn("shrink-0 px-6 pt-6 wrap-anywhere", children ? "pb-1" : "pb-6")}>
            <h2 id={id} className="modal-title font-medium">{title}</h2>
            {description && <div id={`${id}-help`} className="mt-1 text-sm leading-5 text-ink-secondary">{description}</div>}
          </div>
          {/* What does not fit scrolls here, with room at the sides for a field's edge and ring. A page never puts a scroller of its own in a dialog. */}
          {children ? <div className="modal-body">{children}</div> : null}
          <div className="flex shrink-0 items-center justify-end gap-2 px-6 pb-6">
            {footer ?? (
              <>
                <Button className="modal-cancel" variant="secondary" disabled={busy} onClick={dismiss}>
                  {cancelLabel ?? words.controls.cancel}
                </Button>
                {confirmLabel && (
                  <Button className="modal-confirm" loading={busy} aria-disabled={busy || undefined} onClick={confirm} leadingIcon={busy ? <Loader aria-hidden /> : undefined}>
                    {confirmLabel}
                  </Button>
                )}
              </>
            )}
          </div>
          <ModalClose disabled={busy} dismiss={dismiss} />
        </motion.div>
      </div>
    </dialog>
  );
}
