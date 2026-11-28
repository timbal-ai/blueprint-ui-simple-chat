import { createContext, use } from "react";

/** What a `Field` hands the control inside it, so label, hint and error are wired once. */
export interface FieldControl {
  id: string;
  describedBy?: string;
  invalid: boolean;
}

export const FieldContext = createContext<FieldControl | null>(null);

/**
 * The ids and state a control takes from the `Field` around it. A control's
 * own props win, so it also works outside a `Field`.
 */
export function useFieldControl(own: { id?: string; "aria-describedby"?: string; invalid?: boolean }) {
  const field = use(FieldContext);
  const invalid = own.invalid ?? field?.invalid ?? false;
  return {
    id: own.id ?? field?.id,
    "aria-describedby": own["aria-describedby"] ?? field?.describedBy,
    "aria-invalid": invalid || undefined,
  };
}
