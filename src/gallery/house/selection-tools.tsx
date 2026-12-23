import { useState } from "react";
import { SelectionTools, type TextSpan } from "@/house/overlay/selection-tools";
import { CopySheets } from "@/house/icons";
import { toast } from "@/house/controls/toast";
import { cn } from "@/lib/utils";

const note = "The marina gate closes at 16:30. Ask the driver to collect the signed manifest before leaving the north depot.";
export default function SelectionSample() {
  const [marks, setMarks] = useState<string[]>([]);
  function mark({ start, end }: TextSpan, style: string) {
    setMarks(Array.from(note, (_, i) => i >= start && i < end ? style : marks[i] ?? ""));
    toast("Formatting updated", { action: { label: "Undo", onClick: () => setMarks(marks) } });
  }
  const runs: { style: string; text: string }[] = [];
  Array.from(note).forEach((letter, i) => {
    const style = marks[i] ?? "";
    const last = runs.at(-1);
    if (last?.style === style) last.text += letter;
    else runs.push({ style, text: letter });
  });
  return <div className="mx-auto max-w-md text-sm leading-6">
    <h2 className="mb-2 text-heading font-medium">Driver briefing</h2>
    <SelectionTools actions={[
      { label: "Bold", icon: <strong>B</strong>, apply: span => mark(span, "font-bold") },
      { label: "Italic", icon: <em>I</em>, apply: span => mark(span, "italic") },
      { label: "Underline", icon: <u>U</u>, apply: span => mark(span, "underline") },
      { label: "Copy", icon: <CopySheets />, apply: async span => { await navigator.clipboard.writeText(span.text); toast.success("Copied"); } },
      { label: "Clear", apply: span => mark(span, "") },
    ]}>
      {runs.map((run, index) => <span key={index} className={cn(run.style)}>{run.text}</span>)}
    </SelectionTools>
  </div>;
}
