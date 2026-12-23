import { useCallback, useMemo, useState, type ReactNode } from "react";

import { config } from "@/app/config";
import type { ScopeConfig } from "@/house/config";
import { storageKey } from "@/lib/storage";

import { ScopeContext, scopedPath, type ScopeValue } from "./scope-state";

const STORAGE_KEY = storageKey("scope");

function readScope(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY) || null;
  } catch {
    return null;
  }
}

function storeScope(id: string | null) {
  try {
    if (id) window.localStorage.setItem(STORAGE_KEY, id);
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage blocked: the choice holds for this page view.
  }
}

/** The scope the rail's foot chooses (`useScope`), kept between visits on this device. Without `config.scope`, nothing. */
export function ScopeProvider({ children }: { children: ReactNode }) {
  return config.scope ? <Scoped scope={config.scope}>{children}</Scoped> : children;
}

function Scoped({ scope, children }: { scope: ScopeConfig; children: ReactNode }) {
  const groups = scope.useGroups();
  const [chosen, setChosen] = useState(readScope);
  const option = groups.flatMap((group) => group.options).find((item) => item.id === chosen);
  // A choice the options no longer have (another account, a removed region) narrows nothing once they have loaded.
  const id = option || !groups.length ? chosen : null;

  const set = useCallback((next: string | null) => {
    setChosen(next);
    storeScope(next);
  }, []);

  const value = useMemo<ScopeValue>(
    () => ({ id, label: option?.label ?? scope.all, groups, set, scoped: (path) => scopedPath(path, scope.param, id) }),
    [id, option, scope, groups, set],
  );
  return <ScopeContext.Provider value={value}>{children}</ScopeContext.Provider>;
}
