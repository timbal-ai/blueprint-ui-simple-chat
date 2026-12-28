import type { SplitPart } from "@/house/figures/marks";
import { addDays, money, pct, today } from "@/house/format";
import type { ListGroup } from "@/house/list/grouped-list";
import type { ActivityEvent } from "@/house/record/activity-timeline";

/** Hire billed on each of the last fourteen working days, in thousands. */
export const RENT_TREND = [5.1, 5.4, 4.9, 5.8, 6.2, 6.0, 6.6, 6.1, 6.9, 7.2, 7.0, 7.4, 7.1, 7.6];

/** What the rules could not settle, under the reason a person has to look. */
export const FLEET_WAITING: ListGroup[] = [
  {
    id: "price",
    label: "Price under the floor",
    rows: [
      { id: "R-512", title: "Harbour Civils", description: "Two 5 t diggers, three weeks", trailing: pct(-0.18) },
      { id: "R-509", title: "Pine Roofing", description: "A 12 m lift, four days", trailing: pct(-0.12) },
    ],
  },
  { id: "credit", label: "Over their credit", rows: [{ id: "R-507", title: "Coldwell Works", description: "Asks to keep a dumper until Jan 19", trailing: money(6_150) }] },
  { id: "damage", label: "Came back damaged", rows: [{ id: "R-498", title: "Loader LD-08", description: "Broken mirror and a cut tyre", trailing: money(740) }] },
];

const at = (days: number, time: string) => `${addDays(today(), -days)}T${time}`;

export const FLEET_FEED: ActivityEvent[] = [
  { id: "f1", at: at(0, "09:12"), title: "Contract C-3096 extended", body: "Until Jan 19, same rate", kind: "done", state: "done" },
  { id: "f2", at: at(0, "08:40"), title: "Quote sent to Mill Lane Homes", body: "Generator, ten days", kind: "message" },
  { id: "f3", at: at(0, "08:05"), title: "Van 7 left North depot", body: "Three drops before noon", kind: "change" },
  { id: "f4", at: at(1, "18:20"), title: "Site visit logged at Alder Yard", who: "Ines Varga", kind: "note" },
  { id: "f5", at: at(1, "16:02"), title: "Invoice paid by Osk Works", body: money(2_480), kind: "money" },
  { id: "f6", at: at(1, "12:30"), title: "Service booked for EX-12", kind: "change" },
];

const split = (out: number, held: number, free: number, shop: number): SplitPart[] => [
  { key: "out", value: out, state: "open", label: "Out" },
  { key: "held", value: held, state: "waiting", label: "Reserved" },
  { key: "free", value: free, state: "done", label: "Free" },
  { key: "shop", value: shop, state: "draft", label: "Workshop" },
];

export const DEPOTS = [
  { id: "north", name: "North", units: 82, out: 0.61, free: 14, split: split(50, 14, 14, 4) },
  { id: "harbour", name: "Harbour", units: 64, out: 0.55, free: 11, split: split(35, 15, 11, 3) },
  { id: "hills", name: "West Hills", units: 46, out: 0.48, free: 9, split: split(22, 12, 9, 3) },
  { id: "market", name: "South Market", units: 32, out: 0.44, free: 4, split: split(14, 13, 4, 1) },
];
