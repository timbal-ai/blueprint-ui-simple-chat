import { useState } from "react";
import { CapacityTradeoff } from "@/house/access/capacity-tradeoff";

const tasks = [
  { id: "a", label: "Pump overhaul", hours: 14, certificate: "Service" },
  { id: "b", label: "Coolant audit", hours: 7, certificate: "F-Gas" },
  { id: "c", label: "Depot checks", hours: 9, certificate: "Service" },
  { id: "d", label: "Valve survey", hours: 5, certificate: "Service" },
  { id: "e", label: "Parts list", hours: 5, certificate: "Service" },
];
const existing = [
  { id: "f", label: "Bench tests", hours: 13, certificate: "Service" },
  { id: "g", label: "Filter kit", hours: 6, certificate: "Service" },
  { id: "h", label: "Leak checks", hours: 7, certificate: "Service" },
];
const team = [
  { id: "jo", label: "Jo Vale", role: "Technician", hours: 40, capacity: 35, certificates: ["Service", "F-Gas"] },
  { id: "maya", label: "Maya Webb", role: "Technician", hours: 26, capacity: 35, certificates: ["Service"] },
];
export default function CapacitySample() {
  const [moves, setMoves] = useState(new Map<string, string>());
  const [from, ...candidates] = team.map((person) => ({
    ...person,
    hours:
      person.hours +
      tasks.reduce((delta, task) => {
        const owner = moves.get(task.id);
        return delta + (!owner ? 0 : person === team[0] ? -task.hours : owner === person.id ? task.hours : 0);
      }, 0),
  }));
  return (
    <CapacityTradeoff
      from={from}
      initialTask="d"
      context="Maintenance · Dec 21–27 · 2 technicians"
      candidates={candidates.map((person) => ({
        ...person,
        assignments: [...existing, ...tasks.filter((item) => moves.has(item.id))],
      }))}
      tasks={tasks.filter(({ id }) => !moves.has(id))}
      onMove={(task, owner) => {
        setMoves(new Map(moves).set(task, owner));
        return () =>
          setMoves((current) => {
            const next = new Map(current);
            next.delete(task);
            return next;
          });
      }}
    />
  );
}
