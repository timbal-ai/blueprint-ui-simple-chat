import { dayMonth, money, pctMoved } from "@/house/format";
import { words } from "@/house/locale";
import { SheetFacts, SheetFigures, SheetLines, SheetSection } from "@/house/record/record-detail";
import { cn } from "@/lib/utils";

import { payTotals, type PayLine } from "./pay-statement-model";

export type { PayLine } from "./pay-statement-model";

export interface PayStatementProps {
  /** The period it pays, in words: "December 2026". */
  period: string;
  /** The day the money arrives (YYYY-MM-DD). */
  payDate?: string;
  /** How it is paid: "Transfer ··4821". */
  method?: string;
  /** What is paid: salary, hours, bonuses, allowances. They add up to gross pay. */
  earnings: PayLine[];
  /** What is taken off: income tax, the person's social contributions, an advance repaid. */
  deductions: PayLine[];
  /** What the employer pays on top (its social contributions): shown apart, never taken from net pay. */
  employer?: PayLine[];
  /** Last period's net pay: the figure says how much it moved. */
  previousNet?: number;
  className?: string;
}

/**
 * One person's pay for one period, as a European payslip reads: net pay
 * first, then what is paid and what is taken off, each line with how it is
 * worked out and its total under a line (said there, not again up top), the
 * employer's contributions apart. Totals are added from the lines in whole cents; a line that changed
 * since the last statement says so. Money is in the project's currency.
 *
 * It has no card of its own: it sits on the statement's own route or in
 * a section of a person's page.
 *
 * @avoid A whole payroll run: that is `TablePanel` of statements with the
 *   changed pay first, this one in the record.
 */
export function PayStatement({ period, payDate, method, earnings, deductions, employer = [], previousNet, className }: PayStatementProps) {
  const totals = payTotals(earnings, deductions, employer);
  const moved = previousNet ? (totals.net - previousNet) / previousNet : undefined;
  const lines = (items: PayLine[]) =>
    items.map((line) => ({
      id: line.id,
      label: (
        <span className="flex flex-wrap items-baseline gap-x-2">
          {line.label}
          {line.changed ? <span className="text-xs text-ink-tertiary">{words.pay.changed}</span> : null}
        </span>
      ),
      detail: line.note,
      value: money(line.amount, true),
    }));

  return (
    <div className={cn("flex min-w-0 flex-col divide-y divide-hairline *:py-5 *:first:pt-0 *:last:pb-0", className)}>
      <SheetFigures items={[{ label: words.pay.net, value: money(totals.net, true), hint: moved !== undefined && Math.abs(moved) >= 0.005 ? words.pay.moved(pctMoved(moved)) : undefined }]} />
      <SheetSection title={words.pay.earnings}>
        <SheetLines lines={lines(earnings)} total={{ label: words.pay.gross, value: money(totals.gross, true) }} />
      </SheetSection>
      <SheetSection title={words.pay.deductions}>
        <SheetLines lines={lines(deductions)} total={{ label: words.pay.taken, value: money(totals.taken, true) }} />
      </SheetSection>
      {employer.length > 0 ? (
        <SheetSection title={words.pay.employer} aside={words.pay.cost(money(totals.cost, true))}>
          <SheetLines lines={lines(employer)} />
        </SheetSection>
      ) : null}
      <SheetSection>
        <SheetFacts
          items={[
            { label: words.pay.period, value: period },
            payDate ? { label: words.pay.paid, value: dayMonth(payDate) } : null,
            method ? { label: words.pay.method, value: method } : null,
          ]}
        />
      </SheetSection>
    </div>
  );
}
