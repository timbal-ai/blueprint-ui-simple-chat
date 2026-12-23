const PREFIX = "house:";

/** The one prefix of everything the house keeps on the device: a table's columns, the recent searches, the scope, saved views. */
export const storageKey = (name: string) => `${PREFIX}${name}`;

/**
 * Removes what this browser kept for the person signed in: every `house:`
 * key, in `localStorage` and `sessionStorage`. Never a record or a token, but
 * still theirs: on a shared computer the next person must not see it. The
 * theme and the rail (`timbal:`) are the device's and stay; the session
 * tokens are the runtime's, and its `logout` clears them.
 */
export function clearKept() {
  for (const store of [() => window.localStorage, () => window.sessionStorage]) {
    try {
      const area = store();
      const keys = Array.from({ length: area.length }, (_, index) => area.key(index)).filter((key): key is string => key?.startsWith(PREFIX) ?? false);
      for (const key of keys) area.removeItem(key);
    } catch {
      // Storage blocked: nothing was kept.
    }
  }
}
