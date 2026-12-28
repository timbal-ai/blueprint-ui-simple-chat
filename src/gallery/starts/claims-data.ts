import { money } from "@/house/format";

/** A claim on a household policy, with what decides it. */
export interface Claim {
  id: string;
  who: string;
  what: string;
  asks: number;
  /** What the policy pays at most for this. */
  covers: number;
  own: number;
  /** The sentence the answer turns on. */
  lead: string;
  waits: string;
  lines: { id: string; label: string; amountMinor: number; detail?: string }[];
  facts: { label: string; value: string }[];
  history: { id: string; at: string; title: string; body?: string; who?: string }[];
}

const claim = (id: string, who: string, what: string, asks: number, covers: number, lead: string, waits: string, place: string): Claim => ({
  id, who, what, asks, covers, own: 150, lead, waits,
  lines: [
    { id: "work", label: "Repair, as quoted", amountMinor: asks * 100, detail: place },
    { id: "own", label: "Paid by the policyholder", amountMinor: -15_000 },
  ],
  facts: [{ label: "Policy", value: `Home, up to ${money(covers)}` }, { label: "Last claim", value: "None in six years" }, { label: "Wind at the house", value: "104 km/h, that night" }],
  history: [
    { id: "call", at: "2026-12-23T09:12:00", title: "Reported by phone", body: "Water came in at three in the morning.", who: who },
    { id: "visit", at: "2026-12-24T12:40:00", title: "Seen by the surveyor", body: "Eleven tiles gone, the beam is dry.", who: "Olga Prat" },
  ],
});

export const CLAIMS: Claim[] = [
  claim("c1", "Ferran Duch", "Roof lifted by the storm", 3_860, 6_000, "The wind passed the policy’s 96 km/h, and the quote is in line with the last forty roofs.", "Three days", "Pine roof, 22 m²"),
  claim("c2", "Amparo Gil", "Flooded garage", 7_900, 5_000, "The quote is over what the policy pays for a garage.", "Two days", "Pump, floor and two doors"),
  claim("c3", "Jon Etxeberria", "Broken shop window", 1_240, 3_000, "A police report is attached, and the glass is the same as in 2024.", "Yesterday", "Safety glass, 3 m²"),
  claim("c4", "Lucía Nadal", "Burst pipe on a second home", 2_310, 4_000, "Nobody lived there for ninety days: read clause 14 first.", "Today", "Kitchen wall and floor"),
];
