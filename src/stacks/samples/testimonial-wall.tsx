import { TestimonialWall, type WallQuote } from "@/stacks/ui/testimonial-wall";

const QUOTES: WallQuote[] = [
  {
    quote: "We moved 40 carriers onto Relay in a week. Dispatch now sees every late truck before the customer calls us about it.",
    name: "Dana Whitfield",
    role: "Operations lead",
    company: "Northwind Traders",
  },
  {
    quote: "The rate audit paid for the whole year in its first month. It caught duplicate fuel surcharges we had missed since 2023.",
    name: "Marcus Oyelaran",
    role: "Finance director",
    company: "Copper & Pine",
  },
  {
    quote: "Our drivers stopped phoning the office for dock numbers. Everything they need is on the load page, even with no signal.",
    name: "Sofia Marchetti",
    role: "Fleet manager",
    company: "Atlas Coffee",
  },
  {
    quote: "Setup took one afternoon. We imported three years of shipments and the reports matched our books to the dollar.",
    name: "Kenji Watanabe",
    role: "Supply chain analyst",
    company: "Halden Studio",
  },
  {
    quote: "I open the exceptions board with my morning coffee. When it is empty I know the day will be calm, and most days it is.",
    name: "Priya Raman",
    role: "Logistics manager",
    company: "Brightside Dental",
  },
  {
    quote: "Support answers in minutes and in plain words. When we asked for a customs field, it shipped in the very next release.",
    name: "Tomás Herrera",
    role: "Import coordinator",
    company: "Harbor & Vine",
  },
];

/* Six quotes make two per column, so the wall is held a little lower than its 520 px default and stays full. */
export default function TestimonialWallSample() {
  return <TestimonialWall quotes={QUOTES} height={360} aria-label="What shippers say about Relay" />;
}
