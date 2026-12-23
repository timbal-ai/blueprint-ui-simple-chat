import { useRef, useState } from "react";
import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";

export type Write<T> = (value: T) => void | Promise<void>;
export interface FilePiece {
  label: string;
  subtitle?: string;
  className?: string;
}

/** Serialize writes, including Undo. Only commit the local draft after acknowledgement. */
export function useFileAction() {
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  async function run(task: () => void | Promise<void>, confirm = false) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await task();
    } catch (error) {
      toast.error(words.confirm.failed);
      if (confirm) throw error;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function copy(text: string) {
    return run(async () => {
      await navigator.clipboard.writeText(text);
      toast.success(words.work.files.common.copied);
    });
  }
  return { busy, run, copy };
}

export function withUndo(message: string, onClick: () => void) {
  toast.success(message, { action: { label: words.work.files.common.undo, onClick } });
}
