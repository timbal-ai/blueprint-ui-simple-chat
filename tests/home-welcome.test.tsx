import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";

import { SPAIN_OUTLINE } from "@/gallery/house/spain-outline";
import { billedSoFar, homeDay, vanMap } from "@/gallery/screens/home-data";
import { onLand } from "@/house/figures/dotted-map-grid";
import { HomeWelcome, type HomeWelcomeProps } from "@/house/layout/home-welcome";

const draw = (props: Partial<HomeWelcomeProps>) => renderToStaticMarkup(<MemoryRouter><HomeWelcome greeting="Good morning, Alex" line={null} {...props} /></MemoryRouter>);

describe("home welcome", () => {
  test("only what waits is a link, with its count", () => {
    const html = draw({ waiting: [{ label: "Decide purchases", count: 4, to: "/purchases" }, { label: "Pack orders", count: 0, to: "/orders" }] });
    expect(html).toContain('href="/purchases"');
    expect(html).not.toContain("Pack orders");
  });

  test("with nothing waiting there is no empty box, and while it is read there are no links", () => {
    expect(draw({ waiting: [{ label: "Pack orders", count: 0, to: "/orders" }] })).not.toContain("home-waiting");
    const reading = draw({ waiting: [{ label: "Pack orders", count: undefined, to: "/orders" }] });
    expect(reading).toContain("home-waiting");
    expect(reading).not.toContain("<a ");
  });

  test("a product with no places has no map", () => {
    expect(draw({})).not.toContain("home-map");
    expect(draw({ map: { outline: SPAIN_OUTLINE } })).toContain("home-map");
  });

  test("the sample's vans stand on land, and the last to arrive has the caption", () => {
    const home = homeDay();
    expect(home.vans.every((van) => onLand(SPAIN_OUTLINE, van.lng, van.lat, 0.1))).toBe(true);
    expect(vanMap(home.vans).callout?.title).toBe("Valencia");
    expect(vanMap([]).callout).toBeNull();
    expect(billedSoFar(home)).toBeGreaterThan(0);
  });
});
