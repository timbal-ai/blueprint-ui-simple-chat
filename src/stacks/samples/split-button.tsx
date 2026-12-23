import { SplitButton, type SplitButtonAction } from "@/stacks/ui/split-button";
import { Archive, Clock, FileText, Send, Trash } from "@/house/icons";

const ACTIONS: SplitButtonAction[] = [
  { id: "schedule", label: "Schedule send", description: "Tomorrow at 8:00 AM", icon: <Clock />, shortcut: "⌘⇧↵" },
  { id: "archive", label: "Send and archive", icon: <Archive /> },
  { id: "draft", label: "Save draft", icon: <FileText />, shortcut: "⌘S" },
  { id: "discard", label: "Discard draft", icon: <Trash />, destructive: true },
];

export default function SplitButtonSample() {
  return (
    <SplitButton icon={<Send />} onClick={() => {}} actions={ACTIONS} menuLabel="More ways to send" menuWidth={272}>
      Send
    </SplitButton>
  );
}
