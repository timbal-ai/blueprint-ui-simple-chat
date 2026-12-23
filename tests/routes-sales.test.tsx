import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";

import { CONTACTS, contactPath, DEALS, dealPath, LIFECYCLE, OWNERS, STAGES, TAGS } from "@/gallery/screens/sales-data";
import { AccountsTable } from "@/house/list/accounts-table";
import { DealPipelineBoard } from "@/house/list/deal-pipeline-board";
import { DealsClosingSoon } from "@/house/list/deals-closing-soon";
import { ContactRecord } from "@/house/record/contact-record";

const draw = (node: React.ReactNode) => renderToStaticMarkup(<MemoryRouter>{node}</MemoryRouter>);
const noop = () => {};
const board = { deals: DEALS, stages: STAGES, wonStage: "won", owners: OWNERS, sizes: [], onChange: noop };

test("a board on its own page links every deal, names nothing twice and creates on a route", () => {
  const html = draw(<DealPipelineBoard {...board} page rowHref={dealPath} onNew={noop} />);
  for (const deal of DEALS) expect(html).toContain(`href="${dealPath(deal)}"`);
  expect(html).not.toContain("<h2 class=\"text-title");
  // The signal is on the card: what puts a close in doubt is why someone opens it.
  expect(html).toContain(DEALS.find((deal) => deal.signal)!.signal!.label);
});

test("without routes the same blocks hold no link to a record", () => {
  expect(draw(<DealPipelineBoard {...board} create={() => DEALS[0]} />)).not.toContain("<a ");
  expect(draw(<DealsClosingSoon deals={DEALS} activity={[]} onWon={noop} />)).not.toContain("<a ");
});

test("the lists link their rows, and a list with nothing to mark won draws no act for it", () => {
  const closing = draw(<DealsClosingSoon page deals={DEALS} rowHref={dealPath} />);
  for (const deal of DEALS.filter((item) => item.close)) expect(closing).toContain(`href="${dealPath(deal)}"`);
  const contacts = draw(<ContactRecord contacts={CONTACTS} owners={OWNERS} stages={LIFECYCLE} tags={TAGS} rowHref={contactPath} onChange={noop} onReach={noop} />);
  expect(contacts).toContain(`href="${contactPath(CONTACTS[0])}"`);
  const row = { id: "a", name: "Acme", plan: "Team", seats: 3, used: 2, annual: 900, growth: 0, renewal: "2027-05-01", health: "Good", history: [90], contacts: [], deals: [], owner: "Ana", weekly: 0.5, notes: "" };
  expect(draw(<AccountsTable title="Accounts" rows={[row]} rowHref={(item) => `/accounts/${item.id}`} />)).toContain('href="/accounts/a"');
});
