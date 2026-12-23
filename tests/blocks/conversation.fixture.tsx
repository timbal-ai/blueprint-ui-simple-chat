import { useState } from "react";
import { createRoot } from "react-dom/client";

import "@/index.css";
import { PromptBox } from "@/chat/prompt-box";
import { ClarifyingQuestion } from "@/house/conversation/clarifying-question";
import { ThinkingState } from "@/house/conversation/thinking-state";
import { ToolCall } from "@/house/conversation/tool-call";

export function Example() {
  const [sent, setSent] = useState("");
  const [running, setRunning] = useState(false);
  const [answer, setAnswer] = useState("");
  return (
    <>
      <PromptBox
        mark
        streaming={running}
        onSubmit={(text, _, files) => {
          setSent([text, ...files.map((file) => file.name)].join("|"));
          setRunning(true);
        }}
        onStop={() => setRunning(false)}
      />
      <output id="sent">{sent}</output>
      <ThinkingState state={running ? "thinking" : "done"} text={["Analysis"]} />
      <ToolCall title="Inspect" tool="inspect" status={running ? "running" : "success"} input="<em>Input</em>" output={running ? undefined : "Done"} />
      <ClarifyingQuestion
        question="Where?"
        options={[{ id: "1", label: "Here" }, { id: "2", label: "There" }]}
        allowOther
        onValueChange={(value) => setAnswer(value ? "text" in value ? value.text : value.optionId : "")}
      />
      <output id="answer">{answer}</output>
      <div id="dictation">
        <PromptBox dictate={async () => "Transcription"} onSubmit={() => setSent("Unexpected")} />
      </div>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<Example />);
