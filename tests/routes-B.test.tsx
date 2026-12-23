import { expect, test } from "bun:test";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { ColumnChooser } from "@/house/list/column-chooser";
import { FilterableTable } from "@/house/list/filterable-table";
import { BulkEditList } from "@/house/planning/bulk-edit-list";
import { BillingHistory } from "@/house/money/billing-history";
import { InvoicesWorkspace } from "@/house/money/invoices-workspace";
import { TransactionsLedger } from "@/house/money/transactions-ledger";
import { OrderDetail } from "@/house/stock/order-detail";
import { OrdersWorkspace } from "@/house/stock/orders-workspace";
import { ProductCatalog } from "@/house/stock/product-catalog";
import { ShipmentTracking } from "@/house/stock/shipment-tracking";

const render = (node: ReactNode) => renderToStaticMarkup(<MemoryRouter>{node}</MemoryRouter>);
const noop = () => {};
const date = "2026-06-10";
const records = ["r1", "r2"].map((id) => ({ id, label: id }));
const rowHref = (row: { id: string }) => `/list/${row.id}`;
const routes = { page: true, rowHref };

// Server rendering starts with the narrow layout: every row opens its own route.
function check(block: (props: Partial<typeof routes>) => ReactNode) {
  const sample = render(block({}));
  expect(sample).not.toContain('href="/list/');
  expect(sample).toMatch(/<h2\b[^>]*text-title/);
  const screen = render(block(routes));
  expect(screen).not.toMatch(/<h2\b[^>]*text-title/);
  for (const row of records) expect(screen).toMatch(new RegExp(`<a [^>]*href="${rowHref(row)}"`));
  expect(screen).not.toMatch(/<a\b[^>]*>(?:(?!<\/a>)[\s\S])*?<button\b/);
  return screen;
}

const orders = records.map((row) => ({
  ...row, customer: row.id, address: "A", origin: "B", placed: date, channel: "C", payment: "D",
  stage: 2 as const, carrier: "E", eta: date, service: "F", events: [], items: [], shipping: 0, basisPoints: 0,
}));
test("dispatch routes keep selection separate and the order page drops its own pager", () => {
  check((props) => <OrdersWorkspace {...props} rows={orders} days={[date]} prior={{ orders: 0, revenue: 0 }} actions={[]} onPrint={noop} />);
  check((props) => <ShipmentTracking {...props} rows={orders} carriers={["E"]} rules={{ carrier: "E", free: true, notify: false }} threshold="0" scope="S" onChange={noop} />);
  const order = (page: boolean) => render(<OrderDetail page={page} rows={orders} onChange={noop} onPrint={noop} />);
  expect(order(false)).toMatch(/<h2\b[^>]*text-title/);
  expect(order(true)).not.toMatch(/<h2\b[^>]*text-title/);
  expect(order(true).match(/<button\b/g)?.length).toBe((order(false).match(/<button\b/g)?.length ?? 0) - 2);
});

test("product names open independently of cart and save buttons", () => {
  const products = records.map((row) => ({ ...row, category: row.id, quantity: 0, price: 10, image: null, rating: 4, reviews: 2, stock: 2 }));
  check((props) => <ProductCatalog {...props} products={products} label="X" description="Y" shipping={0} freeFrom={20} onChange={noop} onCheckout={noop} />);
});

test("narrow finance lists link to each record instead of stacking a preview", () => {
  const rows = records.map((row) => ({ ...row, date, account: "X", lines: [] }));
  check((props) => <BillingHistory {...props} label="X" invoices={rows.map((r) => ({ ...r, period: date, seats: 1, tax: 0, method: "M", status: "paid" }))} onDownload={noop} />);
  check((props) => <InvoicesWorkspace {...props} label="X" rows={rows.map((r) => ({ ...r, due: date, customer: r.id, address: "Z", state: "sent", history: [] }))} onAction={noop} />);
  check((props) => <TransactionsLedger {...props} label="X" rows={rows.map((r) => ({ ...r, amount: 100, details: "D", time: "12:00", state: "settled" }))} onReceipt={noop} />);
});

test("list names link while checkboxes and column controls remain available", () => {
  const tasks = records.map((row) => ({ ...row, owner: "A", status: "S", due: date }));
  const rows = tasks.map((r) => ({ ...r, name: r.label, plan: "P", used: 1, seats: 2, lastVisit: date, monthly: 100, arrears: 0 }));
  const subscriptions = check((props) => <FilterableTable {...props} title="X" description="Y" updated={date} rows={rows} />);
  expect(subscriptions).toContain('aria-pressed="true"');
  expect(subscriptions).toContain('aria-pressed="false"');
  const list = check((props) => <BulkEditList {...props} label="X" tasks={tasks} owners={[]} statuses={[]} onUpdate={noop} />);
  expect(list).toContain('role="checkbox"');
  check((props) => <ColumnChooser {...props} title="X" rows={rows} getRowId={(r) => r.id} columns={[{ id: "name", header: "N", detail: "D", width: 120 }]} value={{ order: [], hidden: [] }} onSave={noop} />);
});
