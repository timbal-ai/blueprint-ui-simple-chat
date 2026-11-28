import type { ReactNode } from "react";

import { PageFill } from "@/shell/page-body";

export interface ConversationScreenProps {
  /** The thread. It fills the sheet and keeps its composer at the bottom. */
  children: ReactNode;
  /** A column beside the thread from `lg` up: what the conversation is about. Hidden below. */
  aside?: ReactNode;
}

/**
 * Talk to an agent. The thread takes the whole sheet, edge to edge, with the
 * composer pinned; an optional column beside it shows the thing being
 * discussed (a record, a document, sources).
 *
 * @example
 * <ConversationScreen>
 *   <ChatThread workforceId={workforceId} />
 * </ConversationScreen>
 */
export function ConversationScreen({ children, aside }: ConversationScreenProps) {
  return (
    <PageFill bleed className="lg:flex-row">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">{children}</div>
      {aside ? (
        <aside className="min-h-0 w-80 shrink-0 overflow-y-auto overscroll-contain border-l border-hairline p-4 max-lg:hidden">{aside}</aside>
      ) : null}
    </PageFill>
  );
}
