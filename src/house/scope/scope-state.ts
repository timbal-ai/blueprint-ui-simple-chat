import { createContext, useContext } from "react";

import type { ScopeGroup } from "@/house/config";

/** What every screen is narrowed to: a region, a team, a store (`config.scope`), chosen at the rail's foot. */
export interface ScopeValue {
  /** The chosen option, or `null` for the whole set. */
  id: string | null;
  /** In words: the option's label, or the whole set's (`config.scope.all`). Empty where the app has no scope. */
  label: string;
  groups: ScopeGroup[];
  set: (id: string | null) => void;
  /** A read narrowed to the scope: `scoped("/api/orders")` is `/api/orders?region=north`, and unchanged for the whole set. */
  scoped: (path: string) => string;
}

/** `path` with `param=id` added to its query, or as it is when `id` is null. */
export function scopedPath(path: string, param: string, id: string | null): string {
  if (!id) return path;
  return `${path}${path.includes("?") ? "&" : "?"}${encodeURIComponent(param)}=${encodeURIComponent(id)}`;
}

const NO_SCOPE: ScopeValue = { id: null, label: "", groups: [], set: () => {}, scoped: (path) => path };

export const ScopeContext = createContext<ScopeValue>(NO_SCOPE);

/** The scope every read of this screen is narrowed to. Without `config.scope` it narrows nothing. */
export function useScope(): ScopeValue {
  return useContext(ScopeContext);
}
