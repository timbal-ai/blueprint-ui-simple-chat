import { useId, type ReactElement } from "react";
import { CreditCard, Lock } from "@/house/icons";
import { words } from "@/house/locale";
import "@/styles/field-parts.css";

/** Mount the provider-owned payment element here. No card value or input events cross this interface. */
export interface CardInputProps {
  children: ReactElement;
  brand?: string;
  loading?: boolean;
  error?: string;
}

export function CardInput({ children, brand, loading, error }: CardInputProps) {
  const t = words.parts.fields.card;
  const id = useId();
  return <div role="group" aria-label={t.label} aria-describedby={id} className="space-y-2 text-body">
    <div className="field-part form-field flex items-center gap-3 px-3 py-2" aria-invalid={!!error} aria-busy={loading}>
      <CreditCard aria-hidden className="size-5 shrink-0 text-ink-secondary" />
      <div className="min-w-0 flex-1">
        {loading && <span role="status" className="text-ink-secondary">{t.loading}</span>}
        <div hidden={loading}>{children}</div>
      </div>
      {brand && !loading && <span className="rounded-md border border-hairline px-2 py-1 text-xs font-medium">{brand}</span>}
    </div>
    {error && <p role="alert" className="text-destructive">{error}</p>}
    <p id={id} className="flex items-start gap-1.5 text-xs text-ink-secondary">
      <Lock aria-hidden className="size-4 shrink-0" />{t.note}
    </p>
  </div>;
}
