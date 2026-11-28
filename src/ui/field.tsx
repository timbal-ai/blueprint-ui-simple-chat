import { useId, useMemo, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import { FieldContext } from "@/ui/field-context";

/**
 * A labelled control: the label, an optional hint and the error that replaces
 * it. The control inside (`Input`, `Textarea`, `SelectTrigger`, `Checkbox`,
 * `Switch`) takes its id, description and invalid state from here, so nothing
 * is wired by hand.
 *
 * `stacked` puts the label above a field. `inline` puts the copy on the left
 * and the control on the right: a switch or a checkbox in a settings row.
 */
function Field({
  label,
  hint,
  error,
  layout = "stacked",
  className,
  children,
}: {
  label: ReactNode;
  /** One line under the label saying what the value is for. */
  hint?: ReactNode;
  /** Why the value was rejected. Shown instead of the hint, and marks the control invalid. */
  error?: ReactNode;
  layout?: "stacked" | "inline";
  className?: string;
  children: ReactNode;
}) {
  const id = useId();
  const noteId = `${id}-note`;
  const hasNote = Boolean(error ?? hint);
  const control = useMemo(
    () => ({ id, describedBy: hasNote ? noteId : undefined, invalid: Boolean(error) }),
    [id, noteId, hasNote, error],
  );

  const note = error ? (
    <p id={noteId} role="alert" className="text-xs text-destructive">
      {error}
    </p>
  ) : hint ? (
    <p id={noteId} className="text-xs text-ink-tertiary">
      {hint}
    </p>
  ) : null;

  return (
    <FieldContext value={control}>
      {layout === "inline" ? (
        <div data-slot="field" data-layout="inline" className={cn("flex items-start justify-between gap-4", className)}>
          <div className="flex min-w-0 flex-col gap-0.5">
            <label htmlFor={id} className="text-sm font-medium text-ink">
              {label}
            </label>
            {note}
          </div>
          <div className="flex min-h-5.5 shrink-0 items-center">{children}</div>
        </div>
      ) : (
        <div data-slot="field" data-layout="stacked" className={cn("flex min-w-0 flex-col gap-1.5", className)}>
          <label htmlFor={id} className="text-sm font-medium text-ink">
            {label}
          </label>
          {children}
          {note}
        </div>
      )}
    </FieldContext>
  );
}

export { Field };
