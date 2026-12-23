import { useState } from "react";

/** Keep the view locally unless the page supplies it from the address. */
export function useBlockFilters<T extends object>(initial: T, filters?: T, onFiltersChange?: (next: T) => void) {
  const [own, keep] = useState(initial);
  const current = filters ?? own;
  function change(patch: Partial<T>) {
    const next = { ...current, ...patch };
    if (!filters) keep(next);
    onFiltersChange?.(next);
  }
  return [current, change] as const;
}
