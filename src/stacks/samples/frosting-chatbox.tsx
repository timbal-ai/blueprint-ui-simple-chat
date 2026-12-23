import { FrostingChatbox } from "@/stacks/ui/frosting-chatbox";

export default function FrostingChatboxSample() {
  return (
    <div className="w-full max-w-xl">
      <FrostingChatbox placeholder="Ask about this quarter's numbers…" models={["Auto", "Fast", "Thinking"]} onSubmit={() => {}} />
    </div>
  );
}
