import { useState } from "react";

import { StartTurn } from "@/house/agent/start-turn";
import { Facts } from "@/house/record/record-fields";
import { Button } from "@/stacks/ui/button";
import { EmptyState } from "@/stacks/ui/empty-state";

const CASES = [
  { id: "a", title: "Swap a Saturday shift", note: "Since Monday", from: "Iker Sala", to: "Nuria Bel" },
  { id: "b", title: "Leave two hours early", note: "Since yesterday", from: "Omar Kadi", to: "Nobody yet" },
  { id: "c", title: "Change of depot", note: "Today", from: "Lucía Nadal", to: "Port" },
];

export default function StartTurnSample() {
  const [waiting, setWaiting] = useState(CASES);
  const [first, ...next] = waiting;
  if (!first) return <EmptyState title="Nothing waits" description="The next one opens here as it comes in." />;
  return (
    <StartTurn
      className="@container/page"
      title={first.title}
      lead={`${first.from} asks. Everyone else that day stays as they are.`}
      next={next}
      onPick={(id) => setWaiting([...waiting.filter((item) => item.id === id), ...waiting.filter((item) => item.id !== id)])}
      answers={<><Button size="sm" variant="secondary" onClick={() => setWaiting(next)}>Refuse</Button><Button size="sm" onClick={() => setWaiting(next)}>Accept</Button></>}
    >
      <Facts items={[{ label: "Who asks", value: first.from }, { label: "Who covers", value: first.to }]} />
    </StartTurn>
  );
}
