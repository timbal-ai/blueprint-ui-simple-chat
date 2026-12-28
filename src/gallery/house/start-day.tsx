import { StartDay } from "@/house/agent/start-day";
import { Meter } from "@/house/figures/marks";

export default function StartDaySample() {
  return (
    <StartDay
      label="Round of the morning"
      className="mx-auto w-full max-w-2xl"
      stops={[
        { id: "a", at: "8:00", title: "Keys picked up", note: "Reception", when: "past" },
        { id: "b", at: "8:40", title: "Pool test", note: "Chlorine and pH", when: "now", children: <span className="flex items-center gap-3 text-body text-ink-secondary"><Meter value={7.4} max={14} />pH 7.4, as it should be</span> },
        { id: "c", at: "10:15", title: "Boiler room", note: "Pressure since Monday", to: "/gallery/starts/hotel" },
        { id: "d", at: "12:00", title: "Hand over to the afternoon" },
      ]}
    />
  );
}
