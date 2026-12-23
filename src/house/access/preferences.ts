import { useEffect, useState } from "react";
import { save } from "@/house/confirm/save";
import { words } from "@/house/locale";
export interface Preferences<T> {
  value: T;
  onSave: (value: T) => void | Promise<void>;
  savedAt?: string;
}
export function usePreferences<T extends object>({ value, onSave }: Preferences<T>) {
  const [draft, set] = useState<T>(),
    [busy, wait] = useState(false);
  const data = draft ?? value;
  const keys = (Object.keys(data) as (keyof T)[]).filter((k) => data[k] !== value[k]);
  return {
    data,
    busy,
    keys,
    count: keys.length,
    update: (patch: Partial<T>) => set((v) => ({ ...(v ?? value), ...patch })),
    discard: () => set(undefined),
    commit: async () => {
      if (busy || !keys.length) return;
      wait(true);
      const ok = await save({
        send: async () => {
          await onSave(data);
          return true;
        },
        undo: async () => onSave(value),
        done: words.work.access.common.saved,
      });
      if (ok) set(undefined);
      wait(false);
    },
  };
}
export const validAddress = (v: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v) && v.length >= 3 && v.length <= 60;
export const validHandle = (v: string) => /^[a-zA-Z0-9_]{2,30}$/.test(v);
export function useImage(file?: File | null) {
  const [src, set] = useState<string>();
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    set(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return file ? src : undefined;
}
export const options = (values: readonly string[]) => values.map((value) => ({ value, label: value }));
