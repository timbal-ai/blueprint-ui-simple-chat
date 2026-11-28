import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useWorkforces } from "@timbal-ai/timbal-react";

import { WorkspaceContext } from "@/lib/workspace";

/** One workforce fetch shared by the shell (sidebar history) and the chat page. */
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const workforces = useWorkforces();
  const [historyVersion, setHistoryVersion] = useState(0);
  const bumpHistory = useCallback(() => setHistoryVersion((version) => version + 1), []);
  const workforceId = workforces.selectedId || (workforces.error ? "default" : undefined);

  const listError = workforces.error;
  useEffect(() => {
    if (listError) console.error("[workspace] could not list workforces; using the default one", listError);
  }, [listError]);

  const value = useMemo(
    () => ({ workforces, workforceId, historyVersion, bumpHistory }),
    [workforces, workforceId, historyVersion, bumpHistory],
  );
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}
