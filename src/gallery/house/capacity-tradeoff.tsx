import { useState } from "react";
import { CapacityTradeoff, type Member } from "@/house/access/capacity-tradeoff";

const tasks = [
  { id: "a", label: "Chiller inspection", hours: 4, certificate: "F-Gas" },
  { id: "b", label: "Roof access", hours: 2, certificate: "Heights" },
];
const team: Member[] = [
  { id: "jo", label: "Jo Vale", hours: 46, capacity: 40, certificates: ["F-Gas", "Heights"] },
  { id: "maya", label: "Maya Webb", hours: 36, capacity: 40, certificates: ["F-Gas"] },
  { id: "tez", label: "Tez Blake", hours: 32, capacity: 40, certificates: ["Heights"] },
  { id: "cam", label: "Cam Ridge", hours: 39, capacity: 40, certificates: ["Heights", "F-Gas"] },
];

export default function CapacitySample() {
  const [moves, setMoves] = useState(new Map<string, string>());
  const [from, ...candidates] = team.map((person) => ({
    ...person, hours: person.hours + tasks.reduce((delta, task) => {
      const owner = moves.get(task.id);
      return delta + (!owner ? 0 : person === team[0] ? -task.hours : owner === person.id ? task.hours : 0);
    }, 0),
  }));
  return <CapacityTradeoff from={from} candidates={candidates} tasks={tasks.filter(({ id }) => !moves.has(id))}
    onMove={(task, owner) => {
      setMoves(new Map(moves).set(task, owner));
      return () => setMoves((current) => { const next = new Map(current); next.delete(task); return next; });
    }} />;
}
