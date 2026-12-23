import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";

import { draftOrder, ORDERS, orderFigures } from "@/gallery/screens/orders-data";
import { ListFigures } from "@/house/figures/list-figures";
import { toCsv } from "@/house/list/export-csv";

describe("ListFigures", () => {
  test("a dash stands for a change with nothing before it, and a bad change is not green", () => {
    const html = render(<ListFigures label="Orders" figures={[
      { label: "Orders", value: "3", change: 0.5 },
      { label: "Fulfilled", value: "4", change: null },
      { label: "Reversals", value: "$9", change: 1, higherIsBetter: false },
    ]} />);
    expect(html.match(/data-good/g)).toHaveLength(1);
    expect(html).toContain("—");
  });

  test("a figure with words is reached with Tab and described by them", () => {
    const html = render(<ListFigures label="Orders" figures={[{ label: "Orders", value: "3", hint: "Orders received" }]} />);
    expect(html).toContain('tabindex="0"');
    const id = html.match(/aria-describedby="([^"]+)"/)?.[1];
    expect(html).toContain(`id="${id}"`);
  });

  test("draws the period before on the same scale, dotted", () => {
    const html = render(<ListFigures label="Orders" figures={[{ label: "Orders", value: "3", spark: [0, 1, 2], before: [0, 4, 0] }]} />);
    expect(html).toContain("data-before");
    expect(html.match(/<path/g)).toHaveLength(2);
  });
});

describe("the orders behind the figures", () => {
  test("a longer period never counts fewer orders", () => {
    const orders = [1, 7, 30].map((days) => Number(String(orderFigures(ORDERS, days)[0].value).replace(/\D/g, "")));
    expect(orders[0]).toBeLessThanOrEqual(orders[1]);
    expect(orders[1]).toBeLessThan(orders[2]);
  });

  test("a new order takes the next number", () => {
    expect(draftOrder(ORDERS).id).toBe("1160");
  });
});

test("a CSV keeps quotes and never lets a text run as a formula", () => {
  const csv = toCsv([{ name: '=SUM(A1) "x"', total: -4 }], [
    { header: "Name", value: (row) => row.name },
    { header: "Total", value: (row) => row.total },
  ]);
  expect(csv).toBe('"Name","Total"\r\n"\'=SUM(A1) ""x""",-4');
});
