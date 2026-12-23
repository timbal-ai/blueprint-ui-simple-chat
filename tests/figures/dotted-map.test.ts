import { describe, expect, test } from "bun:test";

import { aspectOf, cropView, dotLattice, onLand, placed, project, type DottedMapOutline } from "@/house/figures/dotted-map-grid";

/** A square of land, two degrees across, in a frame with sea round it, and one islet drawn nearer through an inset. */
const LAND: DottedMapOutline = {
  frame: { west: 0, east: 4, south: 0, north: 4 },
  shapes: [
    [[1, 1], [3, 1], [3, 3], [1, 3]],
    [[10, 10], [10.4, 10], [10.4, 10.4], [10, 10.4]],
  ],
  insets: [{ box: { west: 9, east: 11, south: 9, north: 11 }, shift: [-6.6, -6.6] }],
};

describe("the dotted map", () => {
  test("a point on land is drawn; one at sea or past the frame is not", () => {
    expect(onLand(LAND, 2, 2)).toBe(true);
    expect(onLand(LAND, 0.5, 0.5)).toBe(false);
    expect(onLand(LAND, 6, 2)).toBe(false);
  });

  test("a point just off a hand-drawn coast stays with a little slack", () => {
    expect(onLand(LAND, 3.1, 2)).toBe(false);
    expect(onLand(LAND, 3.1, 2, 0.2)).toBe(true);
  });

  test("an inset moves its land and its points together", () => {
    const [lng, lat] = placed(LAND, 10.2, 10.2);
    expect(lng).toBeCloseTo(3.6);
    expect(lat).toBeCloseTo(3.6);
    expect(onLand(LAND, 10.2, 10.2)).toBe(true);
    expect(project(LAND, 10.2, 10.2)).not.toBeNull();
  });

  test("the whole frame is drawn: its height follows the outline, and dots fall only on land", () => {
    const width = 200;
    const height = width / aspectOf(LAND);
    const dots = [...dotLattice(LAND, width, 4).matchAll(/M([\d.]+) ([\d.]+)h0/g)].map((match) => [Number(match[1]), Number(match[2])] as const);
    expect(dots.length).toBeGreaterThan(100);
    for (const [x, y] of dots) {
      const lng = (x / width) * 4;
      const lat = 4 - (y / height) * 4;
      expect(onLand(LAND, lng, lat, 0.05)).toBe(true);
    }
  });

  test("a cropped window keeps every point inside its insets, zooming out rather than losing one", () => {
    const inset = { top: 10, right: 10, bottom: 10, left: 30 };
    const points = [
      { x: 0.1, y: 0.2 },
      { x: 0.9, y: 0.8 },
    ];
    const { frame, window } = cropView(LAND, 100, 80, { zoom: 3, bleed: [0.1, 0.1], inset }, points);
    expect(frame).toBeLessThan(300);
    expect(cropView(LAND, 100, 80, { zoom: 3, inset }, [{ x: 0.5, y: 0.5 }]).frame).toBe(300);
    for (const point of points) {
      const x = point.x * frame - window.left;
      const y = point.y * (frame / aspectOf(LAND)) - window.top;
      expect(x).toBeGreaterThanOrEqual(inset.left - 0.001);
      expect(x).toBeLessThanOrEqual(100 - inset.right + 0.001);
      expect(y).toBeGreaterThanOrEqual(inset.top - 0.001);
      expect(y).toBeLessThanOrEqual(80 - inset.bottom + 0.001);
    }
  });
});
