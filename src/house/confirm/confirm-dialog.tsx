import { useState, type ReactNode } from "react";

import { words } from "@/house/locale";
import { Button, type ButtonVariant } from "@/stacks/ui/button";
import { Dialog } from "@/house/controls/dialog";

interface Confirmation {
  /** The act by name, as its button would say it: "Pay", "Send", "Delete". */
  act: string;
  /** The question, with its object: "Pay 4 invoices?". */
  title: string;
  description?: string;
  /** Red, for what removes or refuses. */
  danger?: boolean;
  /** The act may become unavailable while the dialog is open. */
  disabled?: boolean;
  /** Resolve on success; a rejection leaves the dialog open, saying so, ready for another try. */
  onConfirm: () => void | Promise<void>;
  /** Why it failed, when the server says; without it, that it did not go through. */
  error?: string;
  /** What the act acts on, when the title does not say it. */
  children?: ReactNode;
}

export interface ConfirmDialogProps extends Confirmation {
  open: boolean;
  onClose: () => void;
}

export interface ConfirmButtonProps extends Confirmation {
  label?: string;
  variant?: ButtonVariant;
}

/** A compact trigger for one act. Opening it never commits; the button inside does. Key by record when the target changes. */
export function ConfirmButton({ label, variant = "primary", ...confirmation }: ConfirmButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        type="button"
        size="sm"
        variant={variant}
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={confirmation.disabled}
        onClick={() => setOpen(true)}
      >
        {label ?? confirmation.act}
      </Button>
      <ConfirmDialog {...confirmation} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

/**
 * The dialog an act that cannot be undone ends in: what it is, what it acts
 * on, and the button that does it, named for the act. It opens with the focus
 * on the dialog, never on that button, so a stray Enter commits nothing. It
 * closes when `onConfirm` resolves and offers another try when it rejects.
 *
 *   <ConfirmDialog open={open} onClose={close} act="Delete" title="Delete 3 invoices?"
 *     danger onConfirm={() => remove(ids)} />
 */
export function ConfirmDialog({
  open,
  onClose,
  act,
  title,
  description,
  danger = false,
  disabled,
  onConfirm,
  error,
  children,
}: ConfirmDialogProps) {
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const close = () => {
    setFailed(false);
    onClose();
  };
  const confirm = async () => {
    if (pending) return;
    setPending(true);
    setFailed(false);
    try {
      await onConfirm();
      onClose();
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !pending) close();
      }}
      kind="standard"
      size="sm"
      title={title}
      description={description}
      icon={null}
      footer={
        <>
          <Button variant="secondary" disabled={pending} onClick={close}>
            {words.confirm.cancel}
          </Button>
          <Button variant={danger ? "destructive" : "primary"} loading={pending} disabled={disabled} onClick={() => void confirm()}>
            {act}
          </Button>
        </>
      }
    >
      {children}
      {failed ? (
        <p role="alert" className="text-body text-destructive">
          {error ?? words.confirm.failed}
        </p>
      ) : null}
    </Dialog>
  );
}
