import { useCallback, useEffect, useState } from "react";

import { words } from "@/house/locale";
import { storageKey } from "@/lib/storage";

/** A way of looking at a screen that someone named and kept: its state, as the screen keeps it. */
export interface SavedView<S> {
  id: string;
  name: string;
  state: S;
  savedAt: string;
}

/**
 * Where saved views live. A product with an endpoint for them gives its own
 * store (the same four calls over `/api`); the screen does not change.
 * `scope` names what the views belong to: a report, a list.
 */
export interface ViewStore<S> {
  /** Said where a person saves, so nobody expects a view to be where it is not ("Kept in this browser"). */
  note: string;
  list: (scope: string) => Promise<SavedView<S>[]>;
  save: (scope: string, name: string, state: S) => Promise<SavedView<S>>;
  remove: (scope: string, id: string) => Promise<void>;
}

/** A stored entry that reads as a view: anything else (an older shape, a hand edit) is dropped, never applied to a screen. */
function isView<S>(value: unknown): value is SavedView<S> {
  if (typeof value !== "object" || value === null) return false;
  const view = value as Record<string, unknown>;
  return typeof view.id === "string" && typeof view.name === "string" && typeof view.state === "object" && view.state !== null && typeof view.savedAt === "string";
}

/** Views kept in this browser's `localStorage`, under `name` and the scope. Another browser, or a colleague, does not see them. */
export function localViewStore<S>(name: string): ViewStore<S> {
  const keyOf = (scope: string) => storageKey(`${name}:${scope}`);
  const read = (scope: string): SavedView<S>[] => {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(keyOf(scope)) ?? "[]");
      return Array.isArray(parsed) ? parsed.filter(isView<S>) : [];
    } catch {
      return [];
    }
  };
  const write = (scope: string, views: SavedView<S>[]) => localStorage.setItem(keyOf(scope), JSON.stringify(views));
  return {
    note: words.views.kept,
    list: async (scope) => read(scope),
    save: async (scope, name, state) => {
      const view: SavedView<S> = { id: Math.random().toString(36).slice(2, 10), name, state, savedAt: new Date().toISOString() };
      write(scope, [...read(scope).filter((item) => item.name !== name), view]);
      return view;
    },
    remove: async (scope, id) => write(scope, read(scope).filter((item) => item.id !== id)),
  };
}

/** The saved views of one scope, with save and remove. A failed read leaves the list empty and says why in `error`. */
export function useSavedViews<S>(store: ViewStore<S>, scope: string) {
  const [state, setState] = useState<{ scope: string; views: SavedView<S>[]; error: Error | null }>({ scope, views: [], error: null });

  const load = useCallback(async () => {
    try {
      const views = await store.list(scope);
      setState({ scope, views, error: null });
    } catch (reason) {
      setState({ scope, views: [], error: reason instanceof Error ? reason : new Error(String(reason)) });
    }
  }, [store, scope]);

  useEffect(() => {
    void load();
  }, [load]);

  const save = useCallback(
    async (name: string, value: S) => {
      const view = await store.save(scope, name, value);
      await load();
      return view;
    },
    [store, scope, load],
  );

  const remove = useCallback(
    async (id: string) => {
      await store.remove(scope, id);
      await load();
    },
    [store, scope, load],
  );

  return { views: state.scope === scope ? state.views : [], error: state.error, save, remove };
}
