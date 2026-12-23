import { useRef, useState } from "react";
import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";
import type { Commit } from "./fields";

/** Keep a pending quantity visible; a superseded Undo must never overwrite a later edit. */
export function useCartChange<T>(initial: T, commit: Commit<T>) {
  const [value, setValue] = useState(initial);
  const [busy, setBusy] = useState(false);
  const current = useRef(initial);
  const revision = useRef(0);
  const pending = useRef(false);
  async function change(next: T, message?: string) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setValue(next);
    const previous = current.current;
    try {
      await commit(next);
      current.current = next;
      const id = ++revision.current;
      if (message) toast(message, { action: { label: words.confirm.undo, onClick: () => {
        if (revision.current === id) void change(previous);
      } } });
    } catch {
      setValue(previous);
      toast.error(words.confirm.failed);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  return { value, busy, change };
}
