import type { SalesDeal } from "@/house/list/sales-model";
import type { Contact } from "@/house/record/contact-record";
import { addDays, today } from "@/house/format";

import { deals, firms, team } from "../house/people-data";

export const SALES_PATH = "/gallery/screens/sales";
export const CONTACTS_PATH = "/gallery/screens/contacts";
export const dealPath = (deal: Pick<SalesDeal, "id">) => `${SALES_PATH}/${deal.id}`;
export const contactPath = (contact: Pick<Contact, "id">) => `${CONTACTS_PATH}/${contact.id}`;

export const STAGES = [
  { id: "lead", label: "Prospect" },
  { id: "scope", label: "Scoping" },
  { id: "quote", label: "Quoted" },
  { id: "won", label: "Booked" },
];
export const OWNERS = team.slice(0, 4);
export const LIFECYCLE = ["Discovery", "Proposal", "Contract"];
export const TAGS = ["Buyer", "Press lead", "Introducer", "Priority"];

/** Invented for the shelf's sales screens: two of them say why their close is in doubt. */
export const DEALS: SalesDeal[] = deals.map((deal, index) => ({
  ...deal,
  signal:
    index === 4 ? { label: "13 days without contact", tone: "warning" } : index === 0 ? { label: "No decision maker", tone: "warning" } : undefined,
}));

export const CONTACTS: Contact[] = firms.map((company, index) => ({
  company,
  id: company.toLowerCase().replaceAll(" ", "-"),
  name: team[index + 4],
  position: ["Director", "Art buyer", "Studio manager", "Editor"][index % 4],
  owner: team[index % 4],
  stage: LIFECYCLE[index % 3],
  tags: [TAGS[index % 4]],
  email: `sales@studio${index}.example`,
  phone: `+1 202 555 010${index % 10}`,
  last: addDays(today(), -index - 1),
  history: ["Called about proofs", "Sent pricing", "Met at print fair"].map((title, step) => ({
    id: title,
    title,
    kind: step === 0 ? "call" : step === 1 ? "message" : "note",
    at: `${addDays(today(), -index - step * step - 1)}T1${3 - step}:12:00`,
    who: team[index % 4],
  })),
}));
