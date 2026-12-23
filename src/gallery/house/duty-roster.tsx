import { toast } from "@/house/controls/toast";
import { DutyRoster, type DutySlot } from "@/house/reliability/response-log";
const slots: DutySlot[] = [
  { role: "Primary", detail: "Until 18:00", person: { id: "a", name: "Eva Mar" } },
  { role: "Backup", detail: "After 5 min", person: { id: "b", name: "Teo Snow" } },
  { role: "Escalation", detail: "After 15 min", person: { id: "c", name: "Uma Dale" } },
  { role: "Next shift", detail: "18:00–22:00", person: { id: "d", name: "Sol Vale" } },
];

export default function Cover() {
  return (
    <DutyRoster
      label="Incident duty"
      note="Infrastructure · daily handoff at 18:00 UTC"
      slots={slots}
      pages="9 total · 3 overnight"
      schedule={[
        { shift: "Wed · 18:00", name: "Sol Vale" },
        { shift: "Thu · 18:00", name: "Eva Mar" },
        { shift: "Fri · 18:00", name: "Teo Snow" },
      ]}
      onCall={(id) => {
        toast.success(`Simulated call to ${slots.find((slot) => slot.person?.id === id)?.person?.name}`);
      }}
    />
  );
}
