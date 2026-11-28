import type { ReactNode } from "react";
import { TimbalRuntimeProvider, type ThreadSuggestion } from "@timbal-ai/timbal-react";

import { ChatThreadView } from "@/blocks/chat-thread/chat-thread-view";
import { Button } from "@/ui/button";
import { Sparkle } from "@/ui/icons";
import { Sheet, SheetContent, SheetTrigger } from "@/ui/sheet";

export interface AssistantPanelProps {
  /** The agent the panel talks to. */
  workforceId: string;
  /** The sheet's title: who is answering, or about what. */
  title?: string;
  /** The trigger's label. */
  label?: string;
  /** Your own trigger (one element), in place of the default button. */
  trigger?: ReactNode;
  /** The empty thread's line: what to ask about. */
  welcome?: { title?: string; description?: string };
  /** Starter prompts. Put what the agent should know about the screen in each one's `prompt`. */
  suggestions?: ThreadSuggestion[];
  /** Pass both to control the panel from the page. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * Ask the agent about what is on screen without leaving it: a button that
 * opens a conversation in a side sheet (the whole screen on a phone). The
 * conversation is kept while the page stays mounted, so closing the sheet to
 * look at the page does not lose it. Focus lands in the composer and returns
 * to the button.
 *
 * @avoid A product whose main job is the conversation: that is the chat
 *   template at `/chat`. More than one per screen.
 * @example
 * <AssistantPanel
 *   workforceId={workforceId}
 *   title="Ask about this order"
 *   suggestions={[{ title: "Why is it late?", prompt: `Why is order ${order.number} late? ${JSON.stringify(order)}` }]}
 * />
 */
export function AssistantPanel({ workforceId, title = "Assistant", label = "Ask", trigger, welcome, suggestions, open, onOpenChange }: AssistantPanelProps) {
  return (
    // The runtime sits outside the sheet, so the thread outlives it closing.
    <TimbalRuntimeProvider key={workforceId} workforceId={workforceId} attachments={null} debug={import.meta.env.DEV}>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetTrigger asChild>
          {trigger ?? (
            <Button>
              <Sparkle />
              {label}
            </Button>
          )}
        </SheetTrigger>
        <SheetContent title={title} size="lg" bodyClassName="flex flex-col px-0 pb-0 overflow-hidden">
          <ChatThreadView variant="panel" attachments={false} welcome={welcome ?? { title: "Ask anything" }} suggestions={suggestions} />
        </SheetContent>
      </Sheet>
    </TimbalRuntimeProvider>
  );
}
