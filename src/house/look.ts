import { useSyncExternalStore } from "react";

import { config } from "@/app/config";
import type { LookConfig } from "@/house/config";

const listeners = new Set<() => void>();
let current: LookConfig = config.look;

/**
 * Puts a product's look on the page: the accent, from which `styles/theme.css` works out every shade, and
 * what `styles/identity.css` reads. `main.tsx` calls it once with `config.look`; the gallery, to try others on.
 */
export function applyLook(look: LookConfig) {
  current = look;
  const root = document.documentElement;
  root.style.setProperty("--brand-base", look.accent);
  root.dataset.rail = look.rail;
  root.dataset.nav = look.nav;
  root.dataset.corners = look.corners;
  for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Where the places are: the shell draws a rail or a bar. */
export const useNavPlace = () => useSyncExternalStore(subscribe, () => current.nav, () => config.look.nav);
