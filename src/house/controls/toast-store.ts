import { DURATION_FAST } from "@/lib/motion";

type Tone = "neutral" | "success" | "error";

interface Options {
  id?: string;
  description?: string;
  layout?: "detailed";
  action?: { label: string; onClick: () => void };
}

export interface Notice extends Options {
  key: number;
  tone: Tone;
  title: string;
  closing: boolean;
}

const clock = {
  now: () => performance.now(),
  schedule(fn: () => void, delay: number) {
    const handle = setTimeout(fn, delay);
    return () => clearTimeout(handle);
  },
};

/** One deadline per notice. Interacting with the stack freezes the remaining
 * reading time, not the exit animation or the person's ability to dismiss. */
export function createToastStore(timer = clock) {
  const listeners = new Set<() => void>();
  const timers = new Map<number, { remaining: number; start: number; cancel?: () => void }>();
  let queue: Notice[] = [];
  let nextKey = 0;
  let paused = false;

  function publish(next: Notice[]) {
    queue = next;
    listeners.forEach((notify) => notify());
  }

  function dismiss(key: number) {
    const entry = timers.get(key);
    if (!entry) return;
    entry.cancel?.();
    timers.delete(key);
    publish(queue.map((item) => item.key === key ? { ...item, closing: true } : item));
    timer.schedule(() => publish(queue.filter((item) => item.key !== key)), DURATION_FAST * 1000);
  }

  function resume(key: number) {
    const entry = timers.get(key)!;
    entry.start = timer.now();
    entry.cancel = timer.schedule(() => dismiss(key), entry.remaining);
  }

  function pause(value: boolean) {
    if (value === paused) return;
    paused = value;
    timers.forEach((entry, key) => {
      if (paused) {
        entry.cancel?.();
        entry.remaining = Math.max(0, entry.remaining - (timer.now() - entry.start));
      } else {
        resume(key);
      }
    });
  }

  function send(tone: Tone) {
    return (title: string, options?: Options) => {
      const prior = options?.id === undefined ? undefined : queue.find((item) => item.id === options.id);
      if (prior) {
        timers.get(prior.key)?.cancel?.();
        timers.delete(prior.key);
      }
      const key = ++nextKey;
      timers.set(key, { remaining: 4000, start: timer.now() });
      if (!paused) resume(key);
      publish([{ ...options, key, tone, title, closing: false }, ...queue.filter((item) => item !== prior)]);
    };
  }

  return {
    toast: Object.assign(send("neutral"), { success: send("success"), error: send("error") }),
    snapshot: () => queue,
    subscribe(notify: () => void) {
      listeners.add(notify);
      return () => { listeners.delete(notify); };
    },
    pause,
    dismiss,
    activate(item: Notice) {
      // Consume the action before it can re-enter (including a second Enter).
      if (!timers.has(item.key)) return;
      dismiss(item.key);
      item.action?.onClick();
    },
  };
}

export const notices = createToastStore();
