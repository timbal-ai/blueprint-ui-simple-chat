import type { ReactNode } from "react";

import { PromptBox } from "@/chat/prompt-box";
import { useOptionalCopilot } from "@/house/agent/copilot-state";
import { MessageSquare } from "@/house/icons";
import { toast } from "@/house/controls/toast";

function Shown({ as, children }: { as: string; children: ReactNode }) {
  return (
    <div className="grid gap-2">
      <p className="text-xs text-ink-tertiary">{as}</p>
      {children}
    </div>
  );
}

/**
 * The composer on a screen of its own, in its three faces: the card (the
 * default), the card with the assistant's mark, and the pill inside a capsule
 * the page draws. Sending asks the copilot; with no copilot it says what was asked.
 */
export default function PromptBoxSample() {
  const copilot = useOptionalCopilot();
  const ask = (text: string, _tools: string[], files: File[]) => {
    if (copilot) copilot.ask(text, files);
    else toast("Asked", { description: files.length ? `${text} (${files.length} attached)` : text });
  };

  return (
    <div className="mx-auto grid w-full max-w-2xl gap-6">
      <Shown as="card, the default">
        <PromptBox aria-label="Ask about the invoices" placeholder="Which invoices are late this month?" onSubmit={ask} />
      </Shown>
      <Shown as="card with mark">
        <PromptBox mark aria-label="Ask about the shifts" placeholder="Who is free on Thursday afternoon?" onSubmit={ask} />
      </Shown>
      <Shown as="pill, in a capsule of the page's">
        <div className="flex min-h-11 items-center rounded-full border border-hairline bg-card pr-1.5 pl-4">
          <MessageSquare className="mr-2.5 size-4 shrink-0 text-ink-secondary" />
          <PromptBox variant="pill" attach={false} aria-label="Ask about the orders" placeholder="Ask about the orders" onSubmit={ask} className="min-w-0 flex-1" />
        </div>
      </Shown>
    </div>
  );
}
