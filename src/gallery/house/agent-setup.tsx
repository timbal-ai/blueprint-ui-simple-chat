import { useState } from "react";
import { AgentSetup, type AgentDraft } from "@/house/assistant/agent-setup";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";

function Trial({ draft }: { draft: AgentDraft }) {
  const [question, ask] = useState("When can I collect an order?");
  const [exchange, setExchange] = useState<string[]>([]);
  return (
    <form className="space-y-3" onSubmit={(event) => {
      event.preventDefault();
      const answer = !/collect|pick up/i.test(question) ? "Please ask about collection hours." : draft.knowledge.includes("hours") ? "The desk opens weekdays from nine until five." : "I need the opening hours to answer.";
      setExchange([...exchange, question, `${draft.name}: ${answer}`]);
      ask("");
    }}>
      {exchange.map((line, index) => <p key={index} className={index % 2 ? "text-ink" : "text-ink-secondary"}>{line}</p>)}
      <Input label="Question" value={question} onValueChange={ask} />
      <Button size="sm" variant="secondary" type="submit" disabled={!question.trim()}>Test answer</Button>
    </form>
  );
}

export default function SetupSample() {
  const [value, save] = useState<AgentDraft>({ name: "Collection desk", instructions: "Help visitors plan pickups. Give the desk hours before asking for an order number.", knowledge: ["hours"], tools: [] });
  return <AgentSetup label="Desk assistant" value={value} className="mx-auto w-full max-w-3xl" onSave={save}
    knowledge={[{ id: "hours", label: "Opening hours" }, { id: "directions", label: "Directions" }]} tools={[{ id: "lookup", label: "Look up orders" }]}
    testChat={(draft) => <Trial draft={draft} />} />;
}
