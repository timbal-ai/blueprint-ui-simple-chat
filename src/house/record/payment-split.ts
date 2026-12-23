/** An invoice still to be paid. Amounts are minor units (cents), so they add up exactly. */
export interface OpenInvoice {
  id: string;
  label: string;
  /** YYYY-MM-DD. */
  due: string;
  open: number;
}

/** What goes to each invoice, in minor units; one left at nothing is not in it. */
export type PaymentSplit = Record<string, number>;

/** The payment over the invoices, the longest due first, until one of the two runs out. */
export function oldestFirst(payment: number, invoices: readonly OpenInvoice[]): PaymentSplit {
  let left = payment;
  const split: PaymentSplit = {};
  for (const invoice of [...invoices].sort((a, b) => a.due.localeCompare(b.due))) {
    const part = Math.min(left, invoice.open);
    if (part <= 0) continue;
    split[invoice.id] = part;
    left -= part;
  }
  return split;
}

export function checkSplit(payment: number, invoices: readonly OpenInvoice[], split: PaymentSplit) {
  const used = invoices.filter((invoice) => split[invoice.id] > 0);
  const applied = used.reduce((sum, invoice) => sum + split[invoice.id], 0);
  const over = used.filter((invoice) => split[invoice.id] > invoice.open).map((invoice) => invoice.id);
  return { applied, left: payment - applied, over, count: used.length, valid: applied > 0 && applied <= payment && !over.length };
}
