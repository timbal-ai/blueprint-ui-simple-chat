import { describe, expect, test } from "bun:test";

import { backState, readOrigin } from "@/lib/list-return";

describe("returning through a record with a static route segment", () => {
  const directory = {
    list: "/people",
    search: "?q=two%20words&site=a%2Cb&sort=-name&page=3",
    opened: "/people/profile/7",
    scroll: [{ top: 0, left: 0 }, { top: 320, left: 0 }],
  };
  const profile = {
    list: directory.opened,
    search: "?view=pay",
    opened: `${directory.opened}/payslips/2`,
    scroll: [{ top: 580, left: 0 }],
  };

  test("payslip → profile → directory restores each link and scroll position with the original query", () => {
    const profileState = backState({ origin: profile, parent: directory }, profile.list + profile.search);
    expect(profileState?.restore?.origin).toEqual(profile);
    const list = readOrigin(profileState, directory.list);
    const back = directory.list + (list?.search ?? "");
    expect(back).toBe(directory.list + directory.search);
    expect(backState(profileState, back)?.restore?.origin).toEqual(directory);
  });

  test("a header action carrying just the directory also finds the ancestor", () => {
    expect(backState({ origin: directory }, profile.list + profile.search)).toEqual({ origin: directory });
  });

  test("stepping to another profile keeps the original row, without carrying arbitrary state or older entries", () => {
    const parent = { ...directory, parent: directory, record: { extra: true } };
    const next = { ...profile, list: "/people/profile/8", opened: "/people/profile/8/payslips/1" };
    const state = backState({ origin: next, parent, extra: true }, next.list);
    expect(state).toEqual({ origin: directory, restore: { origin: next } });
  });

  test("a fresh tab, lookalike path or invalid parent cannot provide a directory", () => {
    expect(backState(null, profile.list)).toBeUndefined();
    expect(backState({ origin: directory }, "/people-other/profile/7")).toBeUndefined();
    for (const parent of [null, { ...directory, list: "/other" }, { ...directory, search: "//outside.invalid" }, { ...directory, scroll: {} }]) {
      const state = backState({ origin: profile, parent }, profile.list);
      expect(state?.restore?.origin).toEqual(profile);
      expect(state?.origin).toBeUndefined();
    }
  });
});
