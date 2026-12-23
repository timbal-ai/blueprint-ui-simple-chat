import { addDays, today } from "@/house/format";
import type { ActivityEvent } from "@/house/record/activity-timeline-model";
import { queueOrder, type Decision, type DecisionItem } from "@/house/record/decision-queue-model";
import type { SelectOption } from "@/house/controls/select";

/** A purchase waiting for a budget owner at a facilities company, invented for the shelf's approvals screen. */
export interface Purchase extends DecisionItem {
  centre: string;
  supplier: string;
  lines: { id: string; what: string; amount: number }[];
  /** What is left of the centre's budget this quarter, before this one. */
  left: number;
  /** A supplier's invoice that pays on approval, rather than an order to place. */
  pays: boolean;
  /** When it was decided (ISO). */
  decidedAt?: string;
  /** What happened to it, newest first, besides its coming in and its decision. */
  events?: ActivityEvent[];
}

const ORDER: Decision[] = [
  { id: "refuse", label: "Refuse", done: "Refused" },
  { id: "approve", label: "Approve", done: "Approved", primary: true, final: true },
];
const INVOICE: Decision[] = [
  { id: "refuse", label: "Refuse", done: "Refused" },
  { id: "pay", label: "Pay", done: "Paid", primary: true, final: true },
];
/** Both committing a budget and paying an invoice ask first (R12). */
export const decisionsOf = (purchase: Pick<Purchase, "pays">) => (purchase.pays ? INVOICE : ORDER);
export const doneOf = (purchase: Purchase) => decisionsOf(purchase).find((decision) => decision.id === purchase.decided)?.done ?? purchase.decided;

export const APPROVALS = "/gallery/screens/approvals";
export const purchasePath = (purchase: Pick<Purchase, "id">) => `${APPROVALS}/${encodeURIComponent(purchase.id)}`;
export const totalOf = (purchase: Purchase) => purchase.lines.reduce((sum, line) => sum + line.amount, 0);

/** The queue as the list shows it, narrowed to one cost centre or not: what previous and next walk. */
export const queueOf = (purchases: Purchase[], centre: string | null) => {
  const { waiting, decided } = queueOrder(CENTRES.some((item) => item.value === centre) ? purchases.filter((purchase) => purchase.centre === centre) : purchases);
  return [...waiting, ...decided];
};

/** A request's history, newest first: its decision, what happened to it, its coming in. */
export function historyOf(purchase: Purchase): ActivityEvent[] {
  return [
    ...(purchase.decided ? [{ id: "decided", at: purchase.decidedAt ?? purchase.since, title: doneOf(purchase) ?? purchase.decided, who: "You", kind: "done" as const }] : []),
    ...(purchase.events ?? []),
    { id: "in", at: purchase.since, title: purchase.pays ? "Invoice received" : "Order requested", who: purchase.who, kind: "file" as const },
  ];
}

export const CENTRES: SelectOption[] = [
  { value: "north", label: "North campus" },
  { value: "harbour", label: "Harbour offices" },
  { value: "labs", label: "Research labs" },
];

const ago = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();

export const PURCHASES: Purchase[] = [
  {
    id: "PO-2291",
    who: "Selin Arslan",
    title: "Chiller compressor, replacement",
    detail: "Coldline Services · North campus",
    since: ago(80),
    due: addDays(today(), -1),
    centre: "north",
    supplier: "Coldline Services",
    lines: [
      { id: "1", what: "Scroll compressor, 25 kW", amount: 6_480 },
      { id: "2", what: "Fitting and refrigerant", amount: 1_150 },
    ],
    left: 9_200,
    pays: false,
    events: [
      { id: "e2", at: ago(26), title: "Reminder sent", body: "The chiller serves the server room; the supplier holds the part until Friday.", who: "Selin Arslan", kind: "message" },
      { id: "e1", at: ago(78), title: "Quote attached", who: "Selin Arslan", kind: "file", files: [{ name: "Coldline quote.pdf", meta: "2 pages" }] },
    ],
  },
  {
    id: "INV-7730",
    who: "Owen Pryce",
    title: "Window cleaning, December",
    detail: "Clearview Facades · Harbour offices",
    since: ago(30),
    centre: "harbour",
    supplier: "Clearview Facades",
    lines: [{ id: "1", what: "Four towers, outside faces", amount: 2_340 }],
    left: 4_100,
    pays: true,
    events: [{ id: "e1", at: ago(28), title: "Matched to order PO-2244", kind: "change" }],
  },
  {
    id: "PO-2296",
    who: "Mirela Popescu",
    title: "Fume cupboard airflow tests",
    detail: "Labsafe · Research labs",
    since: ago(22),
    centre: "labs",
    supplier: "Labsafe",
    lines: [{ id: "1", what: "Twelve cupboards, annual test", amount: 1_920 }],
    left: 1_500,
    pays: false,
  },
  {
    id: "PO-2299",
    who: "Selin Arslan",
    title: "Grit bins and salt, winter stock",
    detail: "Roadmark Supplies · North campus",
    since: ago(4),
    centre: "north",
    supplier: "Roadmark Supplies",
    lines: [
      { id: "1", what: "Grit bins, 400 l", amount: 540 },
      { id: "2", what: "Rock salt, 2 t", amount: 380 },
    ],
    left: 9_200,
    pays: false,
  },
  {
    id: "PO-2280",
    who: "Owen Pryce",
    title: "Lift car mirror",
    detail: "Ascent Lifts · Harbour offices",
    since: ago(190),
    decided: "approve",
    decidedAt: ago(170),
    centre: "harbour",
    supplier: "Ascent Lifts",
    lines: [{ id: "1", what: "Mirror panel, safety glass", amount: 610 }],
    left: 4_710,
    pays: false,
  },
];
