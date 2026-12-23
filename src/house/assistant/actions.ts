import { useId, useRef, useState } from "react";
import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";

export type Action = () => void | Promise<void>;
export type Choice = { id: string; label: string };
export type Entry = { id: string; at: string; text: string };

export function toggle(ids: readonly string[], id: string) {
  return ids.includes(id) ? ids.filter((key) => key !== id) : [...ids, id];
}

/** Keep a rejected confirmation open, in addition to reporting the error. */
export async function confirmAction(action: Action) {
  try {
    await action();
  } catch (error) {
    toast.error(words.confirm.failed);
    throw error;
  }
}

/** Only offer the inverse of the latest successful write. */
export function useAction() {
  const id = useId();
  const pending = useRef(false);
  const [busy, setBusy] = useState(false);
  async function run(action: Action, message?: string, undo?: Action) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    try {
      await action();
      if (message) toast.success(message, {
        id,
        action: undo ? { label: words.work.assistant.actions.undo, onClick: () => void run(undo) } : undefined,
      });
    } catch {
      toast.error(words.confirm.failed);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return { busy, run, noticeId: id };
}
