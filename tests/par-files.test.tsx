import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { changedPassage, characters, mergeParagraphs, redactedText } from "@/house/files/document-model";
import { queueStats, driveUsage } from "@/house/files/drive-model";
import { assignColumn, reviewImport, type ImportReview } from "@/house/files/import-model";
import { RedactionPreview } from "@/house/files/redaction-preview";
import { LinkRepair } from "@/house/files/link-repair";
import { RecordingEditor } from "@/house/files/recording-editor";
import { chapterSpans, firstSentence, overlap } from "@/house/files/timecodes";
import { insert } from "@/house/files/sequence";
import { manifest } from "@/house/files/icon-package";

describe("Drive", () => {
  test("A paused transfer counts towards bytes but not the active ETA", () => {
    const file = { name: "recording", bytes: 120, rate: 4, sent: 21 };
    const stats = queueStats([
      { ...file, id: "a" },
      { ...file, id: "b", paused: true },
      { ...file, id: "c", sent: 145 },
    ]);
    expect(stats.bytes).toBe(360);
    expect(stats.sent).toBe(162);
    expect(stats.active.map((item) => item.id)).toEqual(["a"]);
    expect(stats.rate).toBe(4);
    expect(stats.seconds).toBe(25);
    expect(queueStats([]).seconds).toBe(0);
  });
  test("A folder is counted once, missing storage has a label", () => {
    const child = { id: "a", name: "mix", owner: "Ana", href: "/mix", bytes: 40, kind: "Audio" };
    const folder = { id: "b", name: "Reels", owner: "Teo", children: [child] };
    const usage = driveUsage([folder], 100, "Elsewhere");
    expect(usage.sizes.get(folder)).toBe(40);
    expect(usage.kinds).toEqual([
      ["Elsewhere", 60],
      ["Audio", 40],
    ]);
  });
});

describe("CSV preview, matching and corrections", () => {
  const setup: ImportReview = {
    sheet: {
      headers: ["Artist", "Pass"],
      rows: [
        ["A", "Guest"],
        ["B", "Gust"],
        ["", "Crew"],
        ["", ""],
        ["C", "Guest"],
      ],
    },
    fields: [
      { id: "name", label: "Artist", required: true },
      { id: "pass", label: "Pass", check: (value) => (value === "Gust" ? "Unknown" : undefined), suggest: () => "Guest" },
    ],
    columns: { name: 0, pass: 1 },
    skipped: new Set(),
    needed: "Missing",
    exists: (row) => row.name === "A",
    update: true,
  };
  test("A source column cannot be assigned twice", () => {
    expect(assignColumn(setup.columns, 0, "pass")).toEqual({ name: null, pass: 0 });
    expect(assignColumn(setup.columns, 0)).toEqual({ name: null, pass: 1 });
    expect(setup.columns).toEqual({ name: 0, pass: 1 });
  });
  test("Uncorrected suggestions are excluded; empty rows do not distort coverage", () => {
    const result = reviewImport(setup);
    expect(result.summary.map((group) => group.count)).toEqual([1, 1, 2, 0]);
    expect(result.rows[1].issues[0].suggestion).toBe("Guest");
    expect(result.coverage.map((item) => item.share)).toEqual([0.75, 1]);
    expect(result.ready.map((item) => item.name)).toEqual(["A", "C"]);
  });
  test("Manual skips and existing-entry policy both exclude writes", () => {
    const result = reviewImport({ ...setup, update: false, skipped: new Set([4]) });
    expect(result.ready).toHaveLength(0);
    expect(result.summary.map((item) => item.count)).toEqual([0, 0, 2, 2]);
    expect(reviewImport({ ...setup, sheet: { headers: [], rows: [] } }).coverage[0].share).toBe(0);
  });
});

describe("Proofs and copy", () => {
  test("Inline diffs reconstruct both versions without breaking repeated words", () => {
    for (const [base, next] of [
      ["a a a", "a a"],
      ["a b", "a new b"],
      ["one 🌊", "one 🌙"],
      ["", "a"],
      ["a", ""],
    ]) {
      const { before, removed, added, after } = changedPassage(base, next);
      expect(before + removed + after).toBe(base);
      expect(before + added + after).toBe(next);
    }
    expect(mergeParagraphs([{ id: "1", base: "", local: "a", remote: "b" }], new Map())[0].side).toBeUndefined();
    expect(characters("ñ🛶")).toBe(2);
  });
  test("Invalid ranges fail closed and required redactions block copying", () => {
    const range = { start: 0, end: 3, label: "name", replacement: "[hidden]", required: true };
    expect(redactedText("Ada", [range, range])).toBeNull();
    const markup = renderToStaticMarkup(<RedactionPreview label="Note" text="Ada" ranges={[range]} startClear />);
    expect(markup).toContain("disabled");
    expect(markup).not.toContain("Remove from original");
  });
  test("Unsafe link replacements do not become targets", () => {
    const markup = renderToStaticMarkup(
      <LinkRepair label="Repair" retired="/old" replacement="javascript:bad()" references={[]} onChange={() => {}} />,
    );
    expect(markup).not.toContain('href="javascript:');
    expect(markup).toContain("disabled");
  });
  test("Swapping preserves the slot, and export order follows the size list", () => {
    expect(insert(["a", "b", "c"], "d", 3, "b")).toEqual(["a", "d", "c"]);
    expect(manifest("harbour", [64, 16, 16]).map((file) => file.width)).toEqual([16, 64]);
  });
});

test("Timeline boundaries and empty recordings", () => {
  const a = { start: 0, end: 1500, text: "Tide." };
  const b = { start: 1500, end: 2600, text: "Wind." };
  expect(overlap(a, b)).toBe(0);
  expect(firstSentence([a, b], b)).toBe("Wind.");
  expect(
    chapterSpans(
      [
        { start: 2400, title: "C" },
        { start: 1000, title: "B" },
      ],
      2600,
    )[0].end,
  ).toBe(2400);
  const markup = renderToStaticMarkup(<RecordingEditor label="A" mode="clip" duration={0} lines={[]} onSave={() => "/"} />);
  expect(markup).not.toContain("NaN");
});
