import { useState } from "react";
import { MarkdownEditor } from "@/house/controls/markdown-editor";
import { useCopilot } from "@/house/agent/copilot-state";
export default function MarkdownEditorSample() {
  const { ask } = useCopilot();
  const [value, setValue] = useState("The field team can now attach a delivery receipt to every shipment.");
  return (
    <div data-field-demo="rich-text-toolbar" className="mx-auto w-full max-w-2xl space-y-3 text-body text-ink">
      <p className="font-medium">Release announcement</p>
      <MarkdownEditor label="Release announcement" value={value} onChange={setValue} toolbar="full" onAsk={selection => ask("Edit for clarity: " + selection)} />
    </div>
  );
}
