export type ToastTone = "neutral" | "success" | "error";

export interface ToastOptions {
  title: string;
  description?: string;
  /** `success` and `error` colour the mark; an error is announced at once. */
  tone?: ToastTone;
  /** One short action, e.g. Undo. */
  action?: { label: string; onClick: () => void };
  /** How long it stays, in ms. */
  duration?: number;
}

export interface ToastEntry extends ToastOptions {
  id: number;
  open: boolean;
}

/** The time the close recipe needs before the entry leaves the list. */
const EXIT_MS = 300;

let entries: readonly ToastEntry[] = [];
let nextId = 1;
const listeners = new Set<() => void>();

function set(next: readonly ToastEntry[]) {
  entries = next;
  listeners.forEach((listener) => listener());
}

export function subscribeToasts(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function readToasts() {
  return entries;
}

/** Close a toast: it plays its exit, then leaves the list. */
export function dismissToast(id: number) {
  set(entries.map((entry) => (entry.id === id ? { ...entry, open: false } : entry)));
  window.setTimeout(() => set(entries.filter((entry) => entry.id !== id)), EXIT_MS);
}

/**
 * Show a toast from anywhere: the result of an action the reader just took
 * (saved, copied, failed). Needs `<Toaster />` mounted once in the app.
 */
export function toast(options: ToastOptions) {
  const id = nextId++;
  set([...entries, { ...options, id, open: true }]);
  return id;
}
