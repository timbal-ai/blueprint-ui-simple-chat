import { useState } from "react";
import { ChatAnswerSources, type Feedback } from "@/house/assistant/chat-answer-sources";
import { Button } from "@/stacks/ui/button";

export default function AnswerSample() {
  const [working, setWorking] = useState(false);
  const [feedback, rate] = useState<Feedback>(null);
  const [question, ask] = useState("");
  const title = "Can we open the north pier in May?";
  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <Button size="sm" className="max-sm:min-h-11!" variant="outline" onClick={() => setWorking(!working)}>{working ? "Show completed report" : "Show research in progress"}</Button>
      <ChatAnswerSources label={title}
        research={{ agent: "Harbour desk", title: "North pier opening", state: working ? "running" : "done",
          plan: [{ key: "a", label: "Read the works calendar" }, { key: "b", label: "Check the inspection window" }],
          seen: { a: { state: "done" }, b: { state: working ? "running" : "done" } } }}
        sources={[
          { id: "pier", label: "Pier works · week 19", excerpt: "Scaffolding comes down on 8 May.", href: "https://example.org/pier" },
          { id: "safety", label: "Safety register", excerpt: "First inspection slot: 12 May." },
        ]}
        paragraphs={working ? [] : [
          { text: "Yes, from 13 May if the pier passes inspection. Keep the first two weekends closed to visitors.", citations: ["pier", "safety"] },
          { text: "Book the inspector now. The next opening after 12 May is in June.", citations: ["safety"] },
        ]}
        feedback={feedback} onFeedback={rate} suggestions={[{ label: "What could delay us?" }, { label: "Draft a visitor notice" }]} onAsk={ask} />
      {!working && question && <p className="text-sm text-ink">{question.startsWith("What") ? "High winds could delay scaffold removal and cost us the May inspection." : "The north pier will reopen after its safety inspection, no earlier than 13 May."}</p>}
    </div>
  );
}
