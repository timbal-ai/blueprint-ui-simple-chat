/** One line of a pay statement: a concept paid or taken off. */
export interface PayLine {
  id: string;
  /** The concept: "Base salary", "Night bonus", "Income tax", "Social Security". */
  label: string;
  /** How it is worked out, in a few words: "160 h × 12.50", "15 %", "4.70 % of 2,180.00". */
  note?: string;
  /** This period's amount, in the project's currency; a deduction is written positive. */
  amount: number;
  /** New or different since the last statement: said in words after the line. */
  changed?: boolean;
}

/** Add in cents and convert back to the displayed currency only at the end. */
const centsOf = (lines: PayLine[]) => lines.reduce((cents, line) => cents + Math.round(line.amount * 100), 0);
export const sumLines = (lines: PayLine[] = []) => centsOf(lines) / 100;

export function payTotals(earnings: PayLine[], deductions: PayLine[], employer: PayLine[] = []) {
  const gross = centsOf(earnings);
  const taken = centsOf(deductions);
  const extra = centsOf(employer);
  return { gross: gross / 100, taken: taken / 100, net: (gross - taken) / 100, employer: extra / 100, cost: (gross + extra) / 100 };
}
