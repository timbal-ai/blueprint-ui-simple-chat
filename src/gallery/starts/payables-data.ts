import type { WaterfallChartProps } from "@/house/figures/waterfall-chart";
import { addDays, dayMonth, money, moneyShort, today } from "@/house/format";
import type { FlowStep } from "@/house/list/flow-strip";
import type { ListGroup } from "@/house/list/grouped-list";

/** The way an invoice goes, with how many stand on each step today. */
export const INVOICE_STEPS: FlowStep[] = [
  { id: "read", title: "Read from the inbox", count: 2 },
  { id: "match", title: "Matched to an order", count: 3 },
  { id: "check", title: "Checked by a person", count: 3, tag: { label: "Yours", tone: "warning" } },
  { id: "approve", title: "Approved to pay", count: 1 },
  { id: "run", title: "In Thursday’s run", count: 4 },
];

const row = (id: string, title: string, description: string, amount: number) => ({ id, title, description, trailing: money(amount) });

export const INVOICES_BY_STEP: Record<string, ListGroup[]> = {
  read: [{ id: "today", label: "Arrived today", rows: [row("i1", "Alder Timber", "Read at 8:12", 1_240), row("i2", "City Water", "Read at 8:40", 318)] }],
  match: [{ id: "wait", label: "Waiting for a delivery note", rows: [row("i3", "Harbour Steel", "Order PO-2288", 6_410), row("i4", "Pine Paints", "Order PO-2279", 892), row("i5", "Osk Glass", "No order found", 2_105)] }],
  check: [
    { id: "account", label: "The account has changed", rows: [row("i6", "Moya Electric", "Due Thursday", 22_554)] },
    { id: "amount", label: "Billed more than arrived", rows: [row("i7", "Coldwell Aggregates", "14 t billed and not delivered", 9_438), row("i8", "Vale Cranes", "Two hours over the order", 3_146)] },
  ],
  approve: [{ id: "ready", label: "Over €10,000", rows: [row("i9", "Hidalgo Roofing", "Second signature", 14_520)] }],
  run: [{ id: "out", label: "Leaves on Thursday", rows: [row("i10", "Mill Concrete", "Order PO-2266", 12_300), row("i11", "Tern Rentals", "Order PO-2270", 6_983), row("i12", "Bright Safety", "Order PO-2271", 2_950), row("i13", "Fern Couriers", "Monthly", 1_600)] }],
};

/** Billed for the hundred tonnes ordered; eighty-six came through the gate. */
export const GRAVEL = { id: "AG-20", label: "Gravel 20 mm, tonnes", ordered: 100, received: 86, billed: 100, unitPrice: 9_438 };

export const MONTH_STEPS: WaterfallChartProps = {
  title: "What is left at the end of the month",
  format: moneyShort,
  steps: [
    { label: "Today", value: 142_000 },
    { label: "Certificates in", value: 86_400 },
    { label: "Suppliers", value: -48_600 },
    { label: "Wages", value: -61_200 },
    { label: "Taxes", value: -18_900 },
    { label: dayMonth(addDays(today(), 30)), type: "total" },
  ],
};
