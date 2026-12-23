import { words } from "@/house/locale";
import { toast } from "@/house/controls/toast";

export interface SaveOptions<T> {
  /** The write itself: an `apiSend`. */
  send: () => Promise<T>;
  /** What the person reads once it went through: "Shift moved to Tuesday". */
  done: string;
  /** The write that puts it back, offered as Undo in the toast. Leave it out only for an act that cannot be undone, which asks first (R12). */
  undo?: () => Promise<unknown>;
  /** Reads again what the write changed (a query's `refresh`), after the write and after an undo. */
  refresh?: () => void;
  /** What the person reads when it failed; the server's words go under it. */
  failed?: string;
}

const reasonOf = (reason: unknown) => (reason instanceof Error && reason.message ? reason.message : undefined);

/**
 * A person's write, said the house's way: it is sent, what it changed is read
 * again, a toast says it is done with Undo when it can be undone, and a
 * failure says so with the server's words. Call it from the gesture (a click,
 * a submit), never from an effect (S4). Resolves to the API's answer, or
 * `undefined` when the write failed.
 *
 *   save({
 *     send: () => apiSend(`/api/jobs/${id}`, "PATCH", { state: "done" }),
 *     undo: () => apiSend(`/api/jobs/${id}`, "PATCH", { state: before }),
 *     refresh: jobs.refresh,
 *     done: "Marked as done",
 *   });
 */
export async function save<T>({ send, done, undo, refresh, failed = words.confirm.failed }: SaveOptions<T>): Promise<T | undefined> {
  let answer: T;
  try {
    answer = await send();
  } catch (reason) {
    toast.error(failed, { description: reasonOf(reason), layout: "detailed" });
    return undefined;
  }
  refresh?.();
  const putBack = () =>
    undo?.()
      .then(() => {
        refresh?.();
        toast(words.confirm.undone);
      })
      .catch((reason: unknown) => toast.error(failed, { description: reasonOf(reason), layout: "detailed" }));
  toast(done, undo ? { action: { label: words.confirm.undo, onClick: () => void putBack() } } : undefined);
  return answer;
}
