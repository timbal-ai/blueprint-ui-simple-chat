import { StartBrief } from "@/house/agent/start-brief";
import { Sparkline } from "@/house/figures/marks";

const NO_SHOWS = [6, 4, 9, 7, 5, 11, 23];

export default function StartBriefSample() {
  return (
    <StartBrief
      className="mx-auto w-full max-w-3xl"
      points={[
        { id: "port", text: <><strong>Port</strong> took a third more than a normal Friday. The terrace opened again.</> },
        { id: "mill", text: <>At <strong>Mill</strong>, 23 people who had booked never came.</>, act: { label: "Ask for a card on big tables", to: "/gallery/starts/tables" }, proof: <Sparkline values={NO_SHOWS} tone="warning" height={44} /> },
      ]}
    />
  );
}
