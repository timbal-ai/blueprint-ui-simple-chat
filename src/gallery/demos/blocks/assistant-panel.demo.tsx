import { useState } from "react";

import { AssistantPanel } from "@/blocks/assistant-panel/assistant-panel";
import { DetailList } from "@/blocks/record-sheet/detail-list";
import type { Demo } from "@/gallery/demo";
import { Badge } from "@/ui/badge";
import { Surface } from "@/ui/surface";

const ORDER = [
  { label: "Order", value: "ORD-2041", copyText: "ORD-2041" },
  { label: "Customer", value: "Acme Corp" },
  { label: "Status", value: <Badge tone="warning" dot>Delayed</Badge> },
  { label: "Promised", value: "Dec 2" },
];

/** What the page tells the agent goes in the suggestion's `prompt`: the runtime has no side channel for context. */
const SUGGESTIONS = [
  { title: "Why is this order late?", prompt: "Order ORD-2041 for Acme Corp was promised for Dec 2 and is delayed. Why is it late?" },
  { title: "Draft an apology to the customer", prompt: "Draft a short apology to Acme Corp about the delay of order ORD-2041." },
];

function Page({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Surface title="Order" actions={<AssistantPanel workforceId="support" open={open} onOpenChange={setOpen} welcome={{ title: "Ask about this order" }} suggestions={SUGGESTIONS} />}>
      <DetailList items={ORDER} columns={2} />
    </Surface>
  );
}

const demo: Demo = {
  title: "AssistantPanel",
  summary: "Ask the agent about what is on screen without leaving the screen.",
  states: [
    { id: "closed", label: "On a page: press Ask", render: () => <Page /> },
    { id: "open", label: "Open", solo: true, render: () => <Page defaultOpen /> },
  ],
};

export default demo;
