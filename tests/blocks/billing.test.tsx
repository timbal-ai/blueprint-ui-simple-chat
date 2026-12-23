import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { words } from "@/house/locale";
import { minorCurrency } from "@/house/format";
import { delivery, quietHour, type DeliveryPreferences } from "@/house/access/delivery";
import { validAddress, validHandle } from "@/house/access/preferences";
import { BillingHistory, type BillingInvoice } from "@/house/money/billing-history";
import { allocate, credit, trueUp } from "@/house/money/ledger";
import { ApiKeys } from "@/house/access/api-keys";
import { ChangePlan } from "@/house/money/change-plan";

// The product's language decides the words and the money: the tests read them from where the pieces do.
const say = words.work.money.billing;
const usd = (cents: number) => minorCurrency("USD").format(cents);

test("plan choice separates the bill, savings and unused days from the action", () => {
  const html = renderToStaticMarkup(
    <ChangePlan label="Options" currency="USD" seats={2} current={{ id: "basic", cycle: "monthly" }}
      period={{ start: "2027-01-01", days: 31, elapsed: 18 }} renewal="2027-02-01"
      plans={["basic", "plus"].map((id) => ({
        id, label: id, features: [], monthly: { price: 1000, today: 0, credit: 200 }, annual: { price: 10000, today: 0 },
      }))} onChange={() => {}} />,
  );
  expect(html.match(/type="radio"/g)).toHaveLength(2);
  expect(html).toContain(say.billed(usd(1000), false));
  expect(html).toContain(usd(4000));
  expect(html).toContain(`${say.remaining}: 13`);
  expect(html).toContain(`${say.switchPlan} plus`);
  expect(html).not.toContain(`${say.switchPlan} plus ·`);
});

const preferences: DeliveryPreferences = {
  channels: { security: [false, true, false], review: [true, true, true] },
  connected: true, quiet: true, from: "23:30", until: "06:00", weekdays: false, security: true,
  digest: true, day: 1, at: "09:30", skip: true,
};
const events = [
  { id: "security", group: "Account", label: "Account", mandatory: true, weekly: 2 },
  { id: "review", group: "Work", label: "Review", bundle: true, weekly: 4 },
];
test("quiet hours include the first minute but not the end, including overnight", () => {
  expect(quietHour(23.5, "23:30", "06:00")).toBe(true);
  expect(quietHour(6, "23:30", "06:00")).toBe(false);
  expect(quietHour(3, "23:30", "06:00")).toBe(true);
  expect(quietHour(11, "10:00", "12:00")).toBe(true);
  expect(quietHour(11, "10:00", "10:00")).toBe(false);
});
test("mandatory email survives channel toggles, digest minimum, quiet time and disconnects", () => {
  const sample = delivery(events, preferences, [1]);
  expect(sample.totals).toEqual([2, 6, 4]);
  expect(sample.held).toBe(8);
  expect(delivery(events, { ...preferences, connected: false, skip: false }, []).totals).toEqual([3, 6, 0]);
  expect(delivery(events, { ...preferences, digest: false }, []).totals).toEqual([6, 6, 4]);
  expect(delivery([], preferences, []).held).toBe(0);
});
test("workspace path and mention names have distinct alphabets", () => {
  expect(validAddress("stone-bridge")).toBe(true);
  for (const value of ["", "a", "-team", "team--red", "one/other", "one?x=y", "a".repeat(61)]) expect(validAddress(value)).toBe(false);
  expect(validHandle("user_01")).toBe(true);
  expect(validHandle("not a name")).toBe(false);
});
test("money adjustments preserve the last cent and reject excess", () => {
  expect(allocate(101, [5000, 5000])?.amounts).toEqual([51, 50]);
  expect(allocate(500, [6000, 5000])?.ready).toBe(false);
  expect(credit(100, 2, 60, 2)).toBeNull();
  expect(trueUp([{ ending: true }], 0, 3, 100).ready).toBe(false);
});
test("estimates are selectable but never collected or downloadable", () => {
  const invoice: BillingInvoice = { id: "one", date: "2027-02-01", period: "Feb", seats: 1, status: "estimate",
    lines: [{ id: "plan", label: "Plan", amount: 1800 }], tax: 100, method: "Card" };
  const markup = renderToStaticMarkup(<BillingHistory label="Billing" currency="USD" invoices={[invoice]} onDownload={() => {}} />);
  expect(markup).toContain(usd(0));
  expect(markup).toContain(usd(1900));
  expect(markup).not.toContain(say.download);
  expect(renderToStaticMarkup(<BillingHistory label="Billing" invoices={[]} onDownload={() => {}} />)).not.toContain("NaN");
});
test("key detail never prints more than the trailing four characters or divides by zero", () => {
  const markup = renderToStaticMarkup(<ApiKeys keys={[{ id: "id", label: "Worker", requests: 0, lastFour: "hiddenXYZ1" }]}
    quota={{ max: 0, elapsed: 0, days: 30, reset: "2027-02-01" }} onCreate={() => ""} onRevoke={() => {}} />);
  expect(markup).toContain("••••XYZ1");
  expect(markup).not.toContain("hiddenXYZ1");
  expect(markup).not.toContain("NaN");
});
