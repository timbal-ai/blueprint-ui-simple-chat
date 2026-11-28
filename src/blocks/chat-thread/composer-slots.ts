import { createContext, type ReactNode } from "react";

export interface ComposerSlots {
  /** Beside the attach button: a control that starts something other than a message (a voice call). */
  actions?: ReactNode;
  /** Above the composer, in the thread's column: what that control is doing (a live call). */
  banner?: ReactNode;
  /** False where the thread takes no uploads: the attach button and the drop zone go. */
  attachments?: boolean;
}

/**
 * How `ChatThread` hands its `composerActions` and `composerBanner` to the
 * composer. A context instead of props, so the slot the runtime mounts stays
 * the same component and never loses what is typed in it.
 */
export const ComposerSlotsContext = createContext<ComposerSlots>({});
