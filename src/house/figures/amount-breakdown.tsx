import { useId, useMemo, type ReactNode } from "react";

import { minorCurrency } from "@/house/format";
import { InfoTip } from "@/house/layout/info-tip";
import { cn } from "@/lib/utils";

export interface AmountLine {
  id: string;
  label: string;
  /** Signed minor units. Null is a pending line, never a zero charge. */
  amountMinor: number | null;
  detail?: string;
  hint?: ReactNode;
  unavailable?: boolean;
  /** The label itself becomes the action. Disabled while unavailable. */
  onAction?: () => void;
}

/** A draft's amounts, not a checkout. Give it additive lines, not subtotals
 * of other rows. Pending lines show their explanation instead of a number. */
export function AmountBreakdown({
  title,
  lines,
  totalLabel,
  currency,
  footer,
  plain = false,
  className,
}: {
  title: string;
  lines: readonly AmountLine[];
  totalLabel: string;
  /** ISO 4217; defaults to the project's currency. */
  currency?: string;
  footer?: ReactNode;
  /** Inside a card already: the lines alone, with no face of their own. */
  plain?: boolean;
  className?: string;
}) {
  const heading = useId();
  const { format } = useMemo(() => minorCurrency(currency), [currency]);
  const total = lines.reduce((sum, { amountMinor }) => {
    if (amountMinor === null) return sum;
    return Number.isSafeInteger(amountMinor) && Number.isSafeInteger(sum + amountMinor) ? sum + amountMinor : NaN;
  }, 0);

  return (
    <section aria-labelledby={heading} className={cn("min-w-0", className)}>
      <h2 id={heading} className="mb-3 text-sm font-semibold leading-5 text-ink-strong">{title}</h2>
      <div className={cn("amount-card text-ink", !plain && "rounded-(--r-card) bg-card shadow-(--shadow-surface)")}>
        <dl className={cn("grid gap-2", !plain && "p-4")}>
          {lines.map(({ id, label, detail, hint, amountMinor, unavailable, onAction }) => (
            <div key={id} className="amount-line">
              <dt className={cn("flex min-w-0 items-start gap-1", unavailable && "text-ink-tertiary")}>
                {onAction ? (
                  <button
                    type="button"
                    disabled={unavailable}
                    onClick={onAction}
                    className="rounded-sm text-left underline-offset-2 outline-none enabled:cursor-pointer enabled:text-brand-ink enabled:hover:underline focus-visible:ring-2 focus-visible:ring-brand"
                  >
                    {label}
                  </button>
                ) : label}
                {hint && <InfoTip label={label} className="text-icon">{hint}</InfoTip>}
              </dt>
              {detail && <dd className="amount-detail text-ink-secondary">{detail}</dd>}
              {amountMinor !== null && <dd className="amount-value text-ink-secondary tabular-nums">{format(amountMinor)}</dd>}
            </div>
          ))}
          <div className="amount-line font-semibold text-ink-strong">
            <dt>{totalLabel}</dt>
            <dd className="amount-value tabular-nums" aria-live="polite" aria-atomic="true">{format(total, true)}</dd>
          </div>
        </dl>
        {footer && <div className="rounded-b-(--r-card) border-t border-hairline bg-surface-sunken p-4">{footer}</div>}
      </div>
    </section>
  );
}
