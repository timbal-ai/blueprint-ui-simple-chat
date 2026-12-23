import { useCallback, useState } from "react";

import { storageKey } from "@/lib/storage";

const STORAGE_KEY = storageKey("search-recents");
/** How many searches are kept: the newest first. */
const KEEP = 8;

function read(): string[] {
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === "string").slice(0, KEEP) : [];
  } catch {
    return [];
  }
}

function write(list: string[]) {
  try {
    if (list.length) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage blocked (private mode): the list lasts for this page view.
  }
}

/**
 * The person's recent searches on this device: only the words they typed,
 * kept when a search led somewhere, the newest first, at most eight. Nothing
 * of what was found is stored.
 */
export function useRecentSearches() {
  const [recents, setRecents] = useState(read);

  const remember = useCallback((text: string) => {
    const words = text.trim().replace(/\s+/g, " ");
    if (words.length < 2) return;
    setRecents((list) => {
      const next = [words, ...list.filter((entry) => entry.toLowerCase() !== words.toLowerCase())].slice(0, KEEP);
      write(next);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    write([]);
    setRecents([]);
  }, []);

  return { recents, remember, clear };
}
