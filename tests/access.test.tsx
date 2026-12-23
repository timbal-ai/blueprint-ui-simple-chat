import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ApiKeys } from "@/house/access/api-keys";
import { LimitReached } from "@/house/access/limit-reached";
import { PortalAccess } from "@/house/access/portal-access";
import { ballot, outstanding, passwordChecks, recipients, trade, validCode } from "@/house/access/model";
import { accessEn, accessEs } from "@/house/locale/work/access";

const choices = [{ id: "a", label: "A" }, { id: "b", label: "B" }];
const noop = () => {};

describe("portal", () => {
  test("credentials stay in fields with the right autofill purpose", () => {
    const providers = { providers: [], onProvider: noop };
    const login = renderToStaticMarkup(<PortalAccess mode="sign-in" {...providers} accounts={[]} onSignIn={noop} />);
    const register = renderToStaticMarkup(<PortalAccess mode="sign-up" {...providers} onRegister={noop} />);
    const verify = renderToStaticMarkup(<PortalAccess mode="two-factor-verify" onVerify={noop} onResend={noop} />);
    expect(login).toContain("current-password");
    expect(register).toContain("new-password");
    expect(verify).toContain("one-time-code");
    expect(verify).not.toContain('type="number"');
  });

  test("preserves leading zeroes and rejects overlong or partial codes", () => {
    expect(validCode("000123")).toBe(true);
    for (const input of ["", "12345", "1234567", "12345x"]) expect(validCode(input)).toBe(false);
    expect(passwordChecks("123456789012")).toEqual([true, false, true]);
    expect(passwordChecks("one")).toEqual([false, true, false]);
    expect(passwordChecks("ábcdefghijk1").every(Boolean)).toBe(true);
  });

  test("invite list is optional, deduplicated, and never silently drops a bad address", () => {
    expect(recipients("")).toEqual([]);
    expect(recipients(" A@b.co,\na@b.co ")).toEqual(["a@b.co"]);
    expect(recipients("a@b.co, wrong")).toBeNull();
  });
});

test("only a masked suffix is rendered after key issuance", () => {
  const html = renderToStaticMarkup(<ApiKeys keys={[{ id: "a", label: "Nightly", lastFour: "longsuffix", requests: 0 }]} onCreate={() => "never-render"} onRevoke={noop} />);
  expect(html).toContain("•••• ffix");
  expect(html).not.toContain("longsuffix");
  expect(html).not.toContain("never-render");
});

test("empty, tied, over budget and withdrawn options cannot be submitted", () => {
  expect(ballot([], []).ready).toBe(false);
  expect(ballot(choices, ["a", "b"]).left).toBe(1);
  expect(ballot(choices, ["a", "b", "a"]).ready).toBe(true);
  for (const votes of [["a", "a", "a"], ["a", "a", "b", "b"], ["a", "b", "gone"]]) expect(ballot(choices, votes).ready).toBe(false);
});

test("both loads are recomputed; a full day fits exactly, a missing licence never does", () => {
  const from = { ...choices[0], hours: 44, capacity: 40, certificates: [] };
  const to = { ...choices[1], hours: 36, capacity: 40, certificates: ["R"] };
  const task = { id: "x", label: "Check", certificate: "R", hours: 4 };
  expect(trade(from, to, task)).toEqual({ qualified: true, allowed: true, from: 40, to: 40 });
  expect(trade(from, to, { ...task, hours: 5 })?.allowed).toBe(false);
  expect(trade(from, { ...to, certificates: [] }, task)?.allowed).toBe(false);
  expect(trade(from, to, { ...task, hours: 0 })).toBeUndefined();
  expect(trade(from, from, task)).toBeUndefined();
  expect(trade(from)).toBeUndefined();
});

test("reading is not acknowledgement; a removed owner reopens the check", () => {
  const notes = [{ ...choices[0], critical: true }];
  const answers = new Map([["a", { read: true, owner: "b", acknowledged: false }]]);
  expect(outstanding(notes, choices, answers)).toBe(1);
  answers.get("a")!.acknowledged = true;
  expect(outstanding(notes, choices, answers)).toBe(0);
  expect(outstanding(notes, [], answers)).toBe(1);
});

test("zero allowance never divides by zero", () => {
  const html = renderToStaticMarkup(<LimitReached blocked="Stopped" limits={[{ ...choices[0], used: 0, maximum: 0 }]} choices={[]} />);
  expect(html).not.toMatch(/NaN|Infinity/);
});

test("locale coverage", () => {
  for (const key of Object.keys(accessEn) as (keyof typeof accessEn)[]) {
    expect(Object.keys(accessEs[key]).sort()).toEqual(Object.keys(accessEn[key]).sort());
  }
});
