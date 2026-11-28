import { ChatThread } from "@/blocks/chat-thread/chat-thread";
import type { Demo } from "@/gallery/demo";

/** The thread runs on the real runtime against the backend at `/api` (the fake API in `bun run dev:fake`). */
const AGENT = "support";

const frame = "flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-hairline";

const demo: Demo = {
  title: "ChatThread",
  summary: "A conversation with an agent on the Timbal runtime, in any region of a page.",
  states: [
    {
      id: "welcome",
      label: "A new thread, with starter prompts",
      height: 640,
      render: () => (
        <div className={frame}>
          <ChatThread
            workforceId={AGENT}
            welcome={{ title: "Ask about your tickets", description: "Queues, replies and anything in the knowledge base" }}
            suggestions={[
              { title: "Summarize this week's tickets" },
              { title: "Which open tickets are oldest?" },
              { title: "How did support volume change this week?", description: "With a chart" },
            ]}
          />
        </div>
      ),
    },
    {
      id: "history",
      label: "A past conversation",
      height: 640,
      render: () => (
        <div className={frame}>
          <ChatThread workforceId={AGENT} conversationId="c-101" />
        </div>
      ),
    },
    {
      id: "error",
      label: "A conversation that cannot be loaded",
      height: 360,
      render: () => (
        <div className={frame}>
          <ChatThread workforceId={AGENT} conversationId="c-broken" />
        </div>
      ),
    },
    {
      id: "panel",
      label: "Narrow, without uploads",
      height: 560,
      render: () => (
        <div className={`${frame} max-w-md`}>
          <ChatThread workforceId={AGENT} variant="panel" attachments={false} welcome={{ title: "Ask about this order" }} suggestions={[{ title: "Why is it late?" }]} />
        </div>
      ),
    },
  ],
};

export default demo;
