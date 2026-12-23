import type { FlowStep } from "@/house/list/flow-strip";

export interface Order {
  id: string;
  customer: string;
  step: string;
}

const brief = (system: string, team: string) => ({ system, team });

const STEPS: (Omit<FlowStep, "count" | "detail"> & { brief: { system: string; team: string } })[] = [
  { id: "received", title: "Order received", brief: brief("Reads the order from the shop or the inbox.", "Nothing, unless the order cannot be read.") },
  { id: "checked", title: "Stock checked", brief: brief("Holds what is on the shelf.", "Nothing.") },
  { id: "priced", title: "Priced", tag: { label: "Review", tone: "accent" }, brief: brief("Prices the order from the list.", "Approves a discount over 10%.") },
  { id: "paid", title: "Payment taken", brief: brief("Charges the card on file.", "Nothing, unless the charge fails.") },
  { id: "scheduled", title: "Slot booked", brief: brief("Books the first van slot.", "Nothing.") },
  { id: "picked", title: "Picked", tag: { label: "Mixed", tone: "neutral" }, brief: brief("Prints the pick list in shelf order.", "Picks, and marks what is missing.") },
  { id: "packed", title: "Packed and labelled", brief: brief("Prints the label.", "Packs.") },
  { id: "shipped", title: "On the van", brief: brief("Tells the customer.", "Loads the van.") },
  { id: "delivered", title: "Delivered", brief: brief("Closes the order on the driver's scan.", "Nothing.") },
];

const CUSTOMERS = ["Fernbrook", "Tarn & Vale", "Osk Works", "Lumen & Pine", "Harrow Press", "Quillon", "Northfield Studio"];
const SPREAD = [3, 1, 4, 0, 2, 5, 2, 1, 0];

export const ORDERS: Order[] = SPREAD.flatMap((many, stepIndex) =>
  Array.from({ length: many }, (_, index) => ({
    id: `ORD-${4100 + stepIndex * 10 + index}`,
    customer: CUSTOMERS[(stepIndex + index * 3) % CUSTOMERS.length]!,
    step: STEPS[stepIndex]!.id,
  })),
);

export const FLOW = STEPS;
