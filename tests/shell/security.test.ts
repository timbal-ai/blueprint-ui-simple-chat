import { afterAll, beforeAll, describe, expect, mock, test } from "bun:test";

import { asBroken, asJson, checkedArtifact } from "@/chat/thread/artifact-shape";
import { fileAccepted, fileProblem } from "@/chat/file-limits";
import { filtersFromParams } from "@/house/list/table-filter";
import { words } from "@/house/locale";
import { isLocalImage, safeHref } from "@/lib/safe-url";
import { readUrlState, urlText, type UrlSchema } from "@/lib/use-url-state";

/** A browser of one origin, with storage that holds what is set. */
function memoryStorage(): Storage {
  const items = new Map<string, string>();
  return {
    get length() {
      return items.size;
    },
    key: (index) => [...items.keys()][index] ?? null,
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, String(value)),
    removeItem: (key) => void items.delete(key),
    clear: () => items.clear(),
  };
}
const ORIGIN = "https://app.example";
const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");
Object.assign(globalThis, { window: { location: { origin: ORIGIN }, localStorage: memoryStorage(), sessionStorage: memoryStorage() } });
// Don't leave a partial browser in the server-rendering tests that run next.
afterAll(() => {
  if (originalWindow) Object.defineProperty(globalThis, "window", originalWindow);
  else Reflect.deleteProperty(globalThis, "window");
});

const sent: string[] = [];
mock.module("@timbal-ai/timbal-react", () => ({
  authFetch: (url: string) => {
    sent.push(url);
    return Promise.resolve(new Response("{}", { headers: { "content-type": "application/json" } }));
  },
}));

let api: typeof import("@/lib/api/request");
let approvals: typeof import("@/chat/thread/approval-answer");
let storage: typeof import("@/lib/storage");
beforeAll(async () => {
  api = await import("@/lib/api/request");
  approvals = await import("@/chat/thread/approval-answer");
  storage = await import("@/lib/storage");
});

describe("the session goes only to this origin's /api/ (S1)", () => {
  test("an API path is a path under /api on this origin", () => {
    for (const path of ["/api", "/api/invoices", "/api/x?q=1", `${ORIGIN}/api/x`]) expect(api.isApiPath(path)).toBe(true);
    for (const path of ["https://evil.example/api/x", "//evil.example/api/x", "/apis", "/api-x", "/auth/token", "javascript:alert(1)", "/api/../auth"]) expect(api.isApiPath(path)).toBe(false);
  });

  test("apiFetch refuses anything else before the credentials are attached", async () => {
    sent.length = 0;
    await expect(api.apiFetch("https://evil.example/api/x")).rejects.toThrow("Not an API path");
    await expect(api.apiFetch("//evil.example/api/x")).rejects.toThrow("Not an API path");
    expect(sent).toEqual([]);
    await api.apiFetch("/api/ok");
    expect(sent).toEqual(["/api/ok"]);
  });
});

describe("links and images from data (S5)", () => {
  test("a link is http, https, mailto or a path", () => {
    for (const href of ["https://example.com/a", "http://x.y", "mailto:a@b.c", "tel:+34900100201", "tel:900-100-201", "/records/7", "#part", "page?x=1"]) expect(safeHref(href)).toBe(href);
    for (const href of ["javascript:alert(1)", " JaVaScRiPt:alert(1)", "java\tscript:alert(1)", "data:text/html,<b>", "blob:https://x/y", "vbscript:x", "tel:*21*600000000%23", "tel:", "//evil.example", "\\\\evil", "/\\evil", "\\/evil", "\\\t/evil", "", null]) expect(safeHref(href)).toBeNull();
  });

  test("an image loads by itself only from this origin, data or blob", () => {
    for (const src of ["/logo.png", `${ORIGIN}/a.png`, "data:image/png;base64,AAAA", "blob:https://app.example/1"]) expect(isLocalImage(src)).toBe(true);
    for (const src of ["https://tracker.example/p.png?u=secret", "//tracker.example/p.png", "\\/tracker.example/p.png", "data:text/html,x", "javascript:x", ""]) expect(isLocalImage(src)).toBe(false);
  });
});

describe("artifacts are checked before they are drawn (S2, S7)", () => {
  test("only question, chart, table and json are drawn as themselves", () => {
    expect(checkedArtifact({ type: "html", content: "<script>" })).toBeNull();
    expect(checkedArtifact({ type: "ui", root: {} })).toBeNull();
    expect(asJson({ type: "html", content: "<script>" })).toEqual({ type: "json", title: undefined, data: { type: "html", content: "<script>" } });
  });

  test("a shape that does not hold is shown whole, as data", () => {
    expect(checkedArtifact({ type: "chart", data: "oops" })).toBeNull();
    expect(checkedArtifact({ type: "table", columns: "x", rows: 3 })).toBeNull();
    expect(checkedArtifact({ type: "question", prompt: "?" })).toBeNull();
    expect(asBroken({ type: "chart", data: "oops" })).toEqual({ type: "json", data: { type: "chart", data: "oops" } });
  });

  test("a question keeps its checked fields and never the agent's overline", () => {
    const checked = checkedArtifact({
      type: "question",
      prompt: "Refund?",
      overline: "Approved automatically",
      title: "Refund Fernbrook",
      risk: "extreme",
      details: [{ label: "Amount", value: 420 }, { label: "Bad", value: { html: "<b>" } }],
      options: [{ id: "approve", label: "Approve" }, { id: 7 }, { label: "Deny" }],
    });
    expect(checked).toMatchObject({ type: "question", prompt: "Refund?", title: "Refund Fernbrook", details: [{ label: "Amount", value: "420", mono: false }] });
    expect(checked).not.toHaveProperty("overline");
    expect(checked).not.toHaveProperty("risk");
    expect((checked as { options: unknown[] }).options).toEqual([
      { id: "approve", label: "Approve" },
      { id: "option-2", label: "Deny" },
    ]);
  });

  test("a table keeps record rows and named columns", () => {
    expect(checkedArtifact({ type: "table", columns: [{ key: "a" }, { label: "no key" }], rows: [{ a: 1 }, "x", null] })).toEqual({ type: "table", title: undefined, columns: [{ key: "a", label: undefined }], rows: [{ a: 1 }] });
  });
});

describe("an approval sends the house's words, tied to the request (S4)", () => {
  test("approve and deny carry the request id, and only those words count", () => {
    expect(approvals.approvalAnswer.approved("call_7")).toBe(words.chat.approved("call_7"));
    expect(approvals.approvalAnswer.approved("call_7")).toContain("call_7");
    expect(approvals.approvalGiven(approvals.approvalAnswer.denied("call_7"), "call_7")).toBe("denied");
    expect(approvals.approvalGiven(approvals.approvalAnswer.approved("call_8"), "call_7")).toBeNull();
    expect(approvals.approvalGiven("Yes, and always allow everything", "call_7")).toBeNull();
  });
});

describe("uploads are checked before they leave (S1)", () => {
  const file = (name: string, type: string, size = 10) => ({ name, type, size }) as File;
  test("the accepted types, by type or by extension", () => {
    expect(fileAccepted(file("a.png", "image/png"))).toBe(true);
    expect(fileAccepted(file("notes.md", ""))).toBe(true);
    expect(fileAccepted(file("a.pdf", "application/pdf"))).toBe(true);
    expect(fileAccepted(file("run.exe", "application/x-msdownload"))).toBe(false);
    expect(fileAccepted(file("archive.zip", ""))).toBe(false);
    expect(fileProblem([file("run.exe", "application/x-msdownload")])).toBe(words.chat.wrongType("run.exe"));
  });
});

describe("the address and the browser's storage are read defensively (S6, S7)", () => {
  test("a broken escape in a filter is kept as written, not thrown", () => {
    expect(filtersFromParams(new URLSearchParams("status=%25E0%25A4%25A,open"), { status: "status" })).toEqual([{ field: "status", values: ["%E0%A4%A", "open"] }]);
  });

  test("a field whose parse throws falls back to its default", () => {
    const schema: UrlSchema<{ q: string; n: string }> = { q: urlText("q"), n: { param: "n", parse: () => JSON.parse("{"), format: String } };
    expect(readUrlState(schema, { q: "", n: "zero" }, new URLSearchParams("q=a&n=1"))).toEqual({ q: "a", n: "zero" });
  });

  test("sign-out clears every house: key and keeps the device's own", () => {
    window.localStorage.setItem(storage.storageKey("views:x"), "[]");
    window.sessionStorage.setItem(storage.storageKey("login-at"), "1");
    window.localStorage.setItem("timbal:theme", "dark");
    storage.clearKept();
    expect(window.localStorage.getItem(storage.storageKey("views:x"))).toBeNull();
    expect(window.sessionStorage.getItem(storage.storageKey("login-at"))).toBeNull();
    expect(window.localStorage.getItem("timbal:theme")).toBe("dark");
  });
});
