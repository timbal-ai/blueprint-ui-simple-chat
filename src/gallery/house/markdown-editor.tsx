import { useState } from "react";
import { MarkdownEditor } from "@/house/controls/markdown-editor";

export default function MarkdownEditorSample() {
  const [value, setValue] = useState("## East loading bay\n\n- [x] Inspect seals\n- [ ] Collect the **signed manifest**\n\n> Dispatch before noon.");
  return (
    <div data-field-demo="markdown-editor" className="mx-auto w-full max-w-2xl space-y-3 text-body text-ink">
      <p className="font-medium">Handover notes</p>
      <MarkdownEditor label="Handover notes" value={value} onChange={setValue} />
    </div>
  );
}
