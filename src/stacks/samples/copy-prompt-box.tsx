import { CopyPromptBox, type PromptAssistant } from "@/stacks/ui/copy-prompt-box";
import { Keyboard, MessageSquare, Nodes } from "@/house/icons";

const ASSISTANTS: PromptAssistant[] = [
  { name: "Claude", icon: <Nodes size={16} /> },
  { name: "ChatGPT", icon: <MessageSquare size={16} /> },
  { name: "Cursor", icon: <Keyboard size={16} /> },
];

export default function CopyPromptBoxSample() {
  return (
    <CopyPromptBox
      prompt="Add Halden Payments to this project: install the SDK, create a checkout route, handle the payment webhook and read the keys from .env."
      assistants={ASSISTANTS}
    />
  );
}
