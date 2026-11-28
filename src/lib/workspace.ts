import { createContext, useContext } from "react";
import type { useWorkforces } from "@timbal-ai/timbal-react";

export interface WorkspaceValue {
  workforces: ReturnType<typeof useWorkforces>;
  /**
   * The workforce the chat talks to. Undefined while the list loads; if the
   * list cannot be fetched the runtime's "default" workforce is used, so a
   * single-agent backend still works.
   */
  workforceId: string | undefined;
  /** Bumped when a new thread gets its id, so the sidebar re-lists. */
  historyVersion: number;
  bumpHistory: () => void;
}

export const WorkspaceContext = createContext<WorkspaceValue | null>(null);

export function useWorkspace() {
  const value = useContext(WorkspaceContext);
  if (!value) throw new Error("useWorkspace must be used inside <WorkspaceProvider>");
  return value;
}
