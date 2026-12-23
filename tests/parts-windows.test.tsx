import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { createToastStore } from "@/house/controls/toast-store";
import { Countdown } from "@/house/overlay/countdown";
import { chord, matchingKeys, matchesKey } from "@/house/overlay/keys";
import { cropBox, original, photoPath } from "@/house/overlay/media";
import { PhotoViewer } from "@/house/overlay/photo-viewer";
import { parseDisplay } from "@/house/overlay/preferences";
import { remaining } from "@/house/overlay/remaining";

describe("local media", () => {
  test("only local paths reach images or downloads", () => {
    expect(photoPath(" /photos/a.png ")).toBe("/photos/a.png");
    for (const path of ["//remote.test", "/\\remote.test", "https://remote.test/a", "data:image/svg+xml,x", "blob:abc", "javascript:alert()", ""]) {
      expect(photoPath(path)).toBeUndefined();
      const html = renderToStaticMarkup(<PhotoViewer photos={[{ path, label: "Image" }]} download onClose={() => {}} />);
      expect(html).not.toContain("<img");
      expect(html).not.toContain("href=");
    }
  });
  test("empty viewers and out of range initial positions are safe", () => {
    expect(renderToStaticMarkup(<PhotoViewer photos={[]} onClose={() => {}} />)).not.toContain("NaN");
    expect(renderToStaticMarkup(<PhotoViewer photos={[{ label: "Map", content: <svg /> }]} initial={99} onClose={() => {}} />)).toContain("<svg");
  });
  test("extreme pans stop at the scaled crop boundary, even when turned", () => {
    expect(cropBox(1200, 800, { ...original, x: 1000, y: -1000 })).toEqual({ width: 800, height: 800, x: 200, y: -0 });
    expect(cropBox(1200, 800, { ...original, turns: 1, ratio: "4:5", zoom: 2, x: 900, y: -900 }))
      .toEqual({ width: 400, height: 500, x: 200, y: -350 });
    expect(cropBox(1, 1, { ...original, zoom: 4 }).width).toBe(1);
    expect(cropBox(1024, 768, { ...original, ratio: "16:9" }).height).toBe(576);
  });
});

test("saved display settings cannot restore stale or duplicated fields", () => {
  const views = [{ label: "List", value: "list" }, { label: "Board", value: "board" }];
  const fields = [{ label: "Route", value: "route" }];
  const prefs = parseDisplay({ view: "x", order: { list: { sort: "old", descending: true } }, visible: ["route", "route", "unknown"], compact: "false" }, views, fields);
  expect(prefs.visible).toEqual(["route"]);
  expect(prefs.compact).toBe(false);
  expect(prefs.order.list.sort).toBe("route");
  expect(prefs.order.board.descending).toBe(false);
  expect(parseDisplay(null, [], []).visible).toEqual([]);
});

test("shortcut search handles groups, aliases and platform names", () => {
  const groups = [{ label: "Workspace", items: [{ label: "Find", keys: ["mod+k"], keywords: ["lookup"] }] }];
  for (const term of ["work", "lookup", "Ctrl+K"]) expect(matchingKeys(groups, term, false)).toHaveLength(1);
  expect(matchingKeys(groups, "no match", false)).toHaveLength(0);
  expect(chord("mod+alt+k", true)).toEqual(["⌘", "⌥", "K"]);
  const event = { key: "K", ctrlKey: true, altKey: false, metaKey: false, shiftKey: false } as KeyboardEvent;
  expect(matchesKey("mod+k", event, false)).toBe(true);
  expect(matchesKey("mod+k", event, true)).toBe(false);
});

test("countdown rounds up until the deadline; invalid dates do not tick", () => {
  expect(remaining(86400001, 0)).toEqual([1, 0, 0, 1]);
  expect(remaining(100, 100)).toBeNull();
  expect(remaining(99, 100)).toBeNull();
  expect(remaining(NaN, 0)).toBeNull();
  expect(renderToStaticMarkup(<Countdown until="2000-01-01" label="Order" done="Closed" />)).toContain("Closed");
});

test("notices arriving while expanded wait until the stack is released", () => {
  const delays: number[] = [];
  const store = createToastStore({ now: () => 100, schedule: (_, delay) => { delays.push(delay); return () => {}; } });
  store.pause(true);
  for (const title of ["a", "b", "c", "d"]) store.toast(title);
  expect(delays).toHaveLength(0);
  expect(store.snapshot().map(item => item.title)).toEqual(["d", "c", "b", "a"]);
  store.pause(false);
  expect(delays).toHaveLength(4);
});
