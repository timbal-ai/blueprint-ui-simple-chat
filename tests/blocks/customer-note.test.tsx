import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup as render } from "react-dom/server";

import { words } from "@/house/locale";
import { CustomerNote } from "@/house/record/customer-note";
import { noteFragments } from "@/house/record/customer-note-text";

describe("CustomerNote", () => {
  const note = { author: "Lea Torres", text: "Call on arrival.\nLeave at reception." };
  const action = { label: "Schedule", appliedLabel: "Scheduled" };

  test("keeps the entire message and marks only the first exact match, in reading order", () => {
    const text = "Call here. Call here.\nDesk [3].";
    const parts = noteFragments(text, ["[3]", "Call", "Call here", "here", "here", "desk", ""]);
    expect(parts.map((item) => item.text).join("")).toBe(text);
    expect(parts.filter((item) => item.marked).map((item) => item.text)).toEqual(["Call", "here", "[3]"]);
    expect(noteFragments("", [""])).toEqual([]);
  });

  test("the heading uses the first name and the region keeps the whole author", () => {
    const html = render(<CustomerNote {...note} />);
    expect(html).toContain(`aria-label="${words.tracking.noteFrom(note.author)}"`);
    expect(html).toContain(`>${words.tracking.noteFrom("Lea")}</h3>`);
    expect(html).toContain(note.text);
    expect(html).not.toContain("<button");
  });

  test("title, metadata and highlighted text are data, not markup", () => {
    const html = render(<CustomerNote {...note} text="<img>!" highlights={["<img>"]} title="<title>" meta="<meta>" />);
    expect(html).toContain("<mark>&lt;img&gt;</mark>!");
    expect(html).toContain("&lt;title&gt;");
    expect(html).toContain("&lt;meta&gt;");
  });

  test("controlled state takes precedence over the default; only applied notes offer Undo", () => {
    const pending = render(<CustomerNote {...note} action={action} defaultApplied applied={false} />);
    expect(pending).toContain(">Schedule<");
    expect(pending).not.toContain(words.confirm.undo);
    const applied = render(<CustomerNote {...note} action={action} defaultApplied />);
    expect(applied).toContain("Scheduled");
    expect(applied).toContain(words.confirm.undo);
  });
});
