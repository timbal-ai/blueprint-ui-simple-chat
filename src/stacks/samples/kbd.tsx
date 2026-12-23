import { Kbd, KbdCombo } from "@/stacks/ui/kbd";

export default function KbdSample() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <KbdCombo keys={["⌘", "K"]} />
      <KbdCombo keys={["⇧", "⌘", "P"]} variant="soft" />
      <KbdCombo keys={["G", "I"]} separator="then" />
      <Kbd size="md">Esc</Kbd>
    </div>
  );
}
