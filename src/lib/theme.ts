import { useCallback, useSyncExternalStore } from "react";

export type ThemeMode = "light" | "dark";

/** Same key the pre-paint script in index.html reads. */
const STORAGE_KEY = "timbal:theme";

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function currentMode(): ThemeMode {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

/**
 * The mode is the `dark` class on <html>; every token flips with it. Only an
 * explicit choice is stored, so the default never leaks into storage.
 */
export function useTheme() {
  const mode = useSyncExternalStore(subscribe, currentMode, () => "light" as ThemeMode);

  const setMode = useCallback((next: ThemeMode) => {
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked (private mode, sandboxed preview): the choice
      // still applies for this page view.
    }
    listeners.forEach((listener) => listener());
  }, []);

  return { mode, setMode };
}
