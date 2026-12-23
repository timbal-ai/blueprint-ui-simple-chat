import { useRef, useState } from "react";
import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";

export type Action<T = void> = (value: T) => void | Promise<void>;

/** Ignore an older toast after a newer edit to the same field. */
export function useRecordAction() {
  const [busy, setBusy] = useState(false);
  const version = useRef(0);
  const pending = useRef(false);
  async function run(commit: Action, undo?: Action, message?: string) {
    if (pending.current) return false;
    pending.current = true;
    setBusy(true);
    try {
      await commit();
      const current = ++version.current;
      if (undo) toast.success(message ?? words.confirm.done, { action: {
        label: words.confirm.undo, onClick: () => {
          if (version.current === current) void run(undo);
        },
      } });
      return true;
    } catch {
      toast.error(words.confirm.failed);
      return false;
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return { busy, run };
}

export const recordFace = "mx-auto w-full min-w-0 rounded-(--r-card) bg-card text-body text-ink shadow-(--shadow-surface) wrap-anywhere max-sm:[&_button]:min-h-11! max-sm:[&_button]:min-w-11!";
