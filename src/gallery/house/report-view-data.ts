import { addDays, today } from "@/house/format";

/** One order of the studio: the fact the report measures. */
export interface Order {
  day: string;
  amount: number;
  channel: string;
  region: string;
  product: string;
}

const CHANNELS = ["Website", "Referral", "Marketplace", "Direct"];
const REGIONS = ["North", "South", "East", "West"];
const PRODUCTS: { name: string; price: number }[] = [
  { name: "Logo pack", price: 900 },
  { name: "Brand book", price: 2400 },
  { name: "Website", price: 4800 },
  { name: "Print run", price: 1300 },
  { name: "Motion teaser", price: 3100 },
];

/** The same orders on every load: a small seeded generator, not Math.random. */
function seeded(seed: number) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

const random = seeded(4242);
const pick = <T>(items: T[]) => items[Math.floor(random() * items.length)];
const DAYS = 120;
const now = today();

/**
 * About two hundred orders over the 120 closed days before today, at least
 * one a day, so the line has a point on every day of any period.
 */
export const ORDERS: Order[] = Array.from({ length: DAYS }, (_, index) => addDays(now, -(DAYS - index))).flatMap((day, index) => {
  // The studio picks up over the months: later days take a few more orders.
  const count = 1 + Math.floor(random() * (1.2 + index / 60));
  return Array.from({ length: count }, () => {
    const product = pick(PRODUCTS);
    return {
      day,
      amount: Math.round((product.price * (0.7 + random() * 0.6)) / 10) * 10,
      channel: pick(CHANNELS),
      region: pick(REGIONS),
      product: product.name,
    };
  });
});
