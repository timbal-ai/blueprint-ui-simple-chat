import { describe, expect, test } from "bun:test";

import { createToastStore } from "@/house/controls/toast-store";

/** Advance just this store, without changing the clock for other tests. */
function setup() {
  let now = 0;
  const scheduled = new Map<() => void, number>();
  const store = createToastStore({
    now: () => now,
    schedule(fn, delay) {
      scheduled.set(fn, now + delay);
      return () => scheduled.delete(fn);
    },
  });
  function advance(ms: number) {
    const until = now + ms;
    while (scheduled.size) {
      const [fn, when] = [...scheduled].sort((a, b) => a[1] - b[1])[0];
      if (when > until) break;
      scheduled.delete(fn);
      now = when;
      fn();
    }
    now = until;
  }
  return { ...store, advance };
}

describe("toast", () => {
  test("Undo is a single gesture, even when it immediately posts a new notice", () => {
    const { toast, snapshot, activate, advance } = setup();
    let undone = 0;
    toast("Saved", { action: { label: "Undo", onClick: () => { undone++; toast("Undone"); } } });
    const [saved] = snapshot();
    activate(saved);
    activate(saved);
    expect(undone).toBe(1);
    advance(250);
    expect(snapshot().map((item) => item.title)).toEqual(["Undone"]);
  });

  test("pause preserves remaining time; closing and expiry never trigger Undo", () => {
    const { toast, snapshot, pause, advance, activate } = setup();
    let undone = false;
    toast.success("Done", { action: { label: "Undo", onClick: () => { undone = true; } } });
    advance(3100);
    pause(true);
    toast.error("Retry", { description: "Offline", layout: "detailed" });
    advance(8000);
    pause(false);
    advance(899);
    expect(snapshot().map((item) => item.closing)).toEqual([false, false]);
    advance(1);
    expect(snapshot()[1].closing).toBe(true);
    activate(snapshot()[1]);
    advance(250);
    expect(snapshot().map((item) => item.tone)).toEqual(["error"]);
    advance(3100);
    expect(snapshot()).toHaveLength(0);
    expect(undone).toBe(false);
  });

  test("a replacement by id gets a fresh deadline and invalidates the old action", () => {
    const { toast, snapshot, advance, activate, dismiss } = setup();
    let undone = false;
    toast("A", { id: "draft", action: { label: "Undo", onClick: () => { undone = true; } } });
    const [first] = snapshot();
    advance(3800);
    toast("B", { id: "draft" });
    activate(first);
    advance(500);
    expect(undone).toBe(false);
    expect(snapshot().map((item) => item.title)).toEqual(["B"]);
    dismiss(snapshot()[0].key);
    toast("C", { id: "draft" });
    advance(250);
    expect(snapshot().map((item) => item.title)).toEqual(["C"]);
  });
});
