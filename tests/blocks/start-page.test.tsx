import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";

import { STATES } from "@/app/states";
import { StartPage, type StartPageProps } from "@/house/agent/start-page";
import { PlacePlan } from "@/house/figures/place-plan";

const draw = (props: Partial<StartPageProps>) =>
  renderToStaticMarkup(
    <MemoryRouter>
      <StartPage opening="scene" line="Two jobs have nobody" {...props} />
    </MemoryRouter>,
  );

describe("the start page", () => {
  test("greets by name, and with no name leaves no comma behind", () => {
    expect(draw({ name: "Marta" })).toContain(", Marta</p>");
    expect(draw({ name: "" })).not.toMatch(/, ?<\/p>/);
  });

  test("a pill is a link with its count; nothing waiting is not drawn", () => {
    const html = draw({ waiting: [{ label: "Quotes to answer", count: 3, to: "/quotes" }, { label: "Holidays to approve", count: 0, to: "/holidays" }] });
    expect(html).toContain('href="/quotes"');
    expect(html).not.toContain("Holidays to approve");
    expect(draw({ waiting: [{ label: "Holidays to approve", count: 0, to: "/holidays" }] })).not.toContain("<nav");
  });

  test("each opening keeps the words before the cards, and `first` belongs to the split", () => {
    for (const opening of ["ask", "scene", "split"] as const) {
      const html = draw({ opening, scene: <i>scene</i>, first: <b>call</b>, children: <u>cards</u> });
      expect(html).toContain(`data-opening="${opening}"`);
      expect(html.indexOf("Two jobs have nobody")).toBeLessThan(html.indexOf("cards"));
      expect(html.includes("call")).toBe(opening === "split");
    }
  });
});

describe("the plan of a place", () => {
  // Whatever the product calls its states: one is drawn, another is not.
  const [drawn, absent] = Object.keys(STATES) as (keyof typeof STATES)[];
  const levels = [
    { id: "2", label: "Floor 2", places: [{ id: "201", label: "201" }, { id: "202", label: "202", state: drawn, said: "not sold tonight" }] },
    { id: "0", label: "Ground", wide: true, places: [{ id: "k", label: "Kitchen", note: "Boiler check in 6 days" }] },
  ];

  test("a tile says its state in words, and the key lists only the states drawn", () => {
    const html = renderToStaticMarkup(<PlacePlan label="Rooms" levels={levels} selected="202" onSelect={() => {}} />);
    expect(html).toContain(`aria-label="202, ${STATES[drawn].label}, not sold tonight"`);
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain("Boiler check in 6 days");
    expect(html).not.toContain(`>${STATES[absent].label}<`);
  });

  test("a state the product does not know is left out of the key, and the plan still draws", () => {
    const html = renderToStaticMarkup(<PlacePlan label="Rooms" levels={[{ id: "1", label: "Floor 1", places: [{ id: "a", label: "A", state: "nope" }] }]} />);
    expect(html).toContain('aria-label="A"');
    expect(html).not.toContain("<ul");
  });
});
