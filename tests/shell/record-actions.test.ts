import { describe, expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";

import { fromList, listHref } from "@/gallery/screens/record-list";
import { HeaderActions, type HeaderAct } from "@/house/menu/header-actions";
import { emphasisOf, progressOf } from "@/house/state/define";
import { StatusBadge } from "@/house/state/status-badge";

describe("record actions", () => {
  test("list context survives steps without losing the filters, sort or date range", () => {
    const path = "/gallery/screens/people";
    const search = "?q=freezer+service&sort=-name&from=2026-01-02";
    const route = new URL(fromList(path, "a/b", search), "https://example.invalid");
    expect(route.pathname).toBe(`${path}/a%2Fb`);
    expect(route.searchParams.get("via")).toBe("list");
    expect(listHref(path, route.search)).toBe(path + search);
    expect(listHref(path, "?via=list")).toBe(path);
    expect(listHref(path, search)).toBe(path + search);
  });

  test("one primary, an accessible overflow control and a disabled first step", () => {
    const onSelect = () => { throw new Error("Rendering must not invoke actions"); };
    const acts: HeaderAct[] = [
      { id: "a", label: "First", primary: true, onSelect },
      { id: "b", label: "Second", primary: true, onSelect },
      { id: "c", label: "Third", onSelect },
    ];
    const html = renderToStaticMarkup(createElement(MemoryRouter, null,
      createElement(HeaderActions, { acts, step: { next: "/records/b" } }),
    ));
    expect(html.match(/data-action-face="primary"/g)).toHaveLength(1);
    expect(html).toContain('aria-haspopup="menu"');
    expect(html).toContain('aria-label=');
    expect(html).toContain('href="/records/b"');
    expect(html).toContain('disabled=""');
    expect(html).not.toContain("Third");
  });
});

describe("badge emphasis", () => {
  test("only attention states are filled by default; progress is independent", () => {
    for (const tone of ["warning", "danger", "orange"] as const) expect(emphasisOf({ tone })).toBe("filled");
    for (const tone of ["neutral", "info", "success", "violet", "teal"] as const) expect(emphasisOf({ tone })).toBe("quiet");
    expect(progressOf({ tone: "info" })).toBe("partial");
    expect(progressOf({ tone: "success" })).toBe("complete");
    expect(emphasisOf({ tone: "info", emphasis: "filled" })).toBe("filled");
    const html = renderToStaticMarkup(createElement(StatusBadge, { tone: "warning", emphasis: "quiet" }, "Waiting"));
    expect(html).toContain('data-emphasis="quiet"');
    expect(html).toContain("Waiting");
  });
});
