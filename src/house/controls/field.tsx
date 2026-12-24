import { useId, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * A form's three pieces, so that every label is the same label and every box meets its neighbour.
 *
 * `Input`, `Textarea`, `Select`, `DatePicker`, `Combobox`, `TimeInput`, `NumberInput` and `CurrencyInput`
 * write their own label: pass `label`. `Field` is for what has none (a segmented control, a slider, a file).
 *
 *   <Fields>
 *     <Input label="Destination" … />
 *     <FieldRow widths="2fr 1fr"><Input label="City" … /><Select label="Country" … /></FieldRow>
 *     <Field label="Priority"><SegmentedControl aria-label="Priority" … /></Field>
 *   </Fields>
 */
export function Field({ label, help, error, children, className }: { label: string; /** One short line under it, only when the label cannot say it. */ help?: ReactNode; error?: ReactNode; children: ReactNode; className?: string }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className={cn("w-full min-w-0", className)}>
      <span id={id} className="field-label">{label}</span>
      <div className="min-w-0">{children}</div>
      {error ? <p role="alert" className="pt-1.5 text-body text-(--tone-danger-fg)">{error}</p> : help ? <p className="pt-1.5 text-body text-ink-secondary">{help}</p> : null}
    </div>
  );
}

/** The fields of a form, one under another with one gap. */
export function Fields({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("flex min-w-0 flex-col gap-4", className)}>{children}</div>;
}

/** Fields side by side: labels on one line, boxes on the next, help under them, whatever each one holds. */
export function FieldRow({ children, widths, className }: { children: ReactNode; /** Grid columns when they are not equal: "2fr 1fr". */ widths?: string; className?: string }) {
  return <div className={cn("field-row", className)} style={widths ? { gridTemplateColumns: widths.replace(/([\d.]+fr)/g, "minmax(0,$1)") } : undefined}>{children}</div>;
}
