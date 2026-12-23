import { addDays, today } from "@/house/format";
import { useState } from "react";
import { ProjectTimeline, type ProjectStep } from "@/house/planning/project-timeline";

const at = (n: number) => addDays(today(), n);
export default function ProjectTimelineSample() {
  const [steps, set] = useState<readonly ProjectStep[]>([
    {
      id: "a",
      group: "Curatorial",
      label: "Artist shortlist",
      owner: "Nora",
      start: at(-22),
      end: at(-19),
      progress: 100,
    },
    {
      id: "b",
      group: "Curatorial",
      label: "Loan agreements",
      owner: "Ola",
      start: at(-18),
      end: at(-12),
      after: ["a"],
      progress: 100,
    },
    {
      id: "c",
      group: "Curatorial",
      label: "Floor plan",
      owner: "Jin",
      start: at(-11),
      end: at(-8),
      after: ["b"],
      progress: 100,
    },
    { id: "d", group: "Curatorial", label: "Plan approved", owner: "Sol", start: at(-7), after: ["c"], progress: 100 },
    {
      id: "e",
      group: "Production",
      label: "Lighting",
      owner: "Max",
      start: at(-6),
      end: at(2),
      after: ["d"],
      progress: 45,
    },
    {
      id: "f",
      group: "Production",
      label: "Shipping",
      owner: "Jan",
      start: at(-4),
      end: at(2),
      after: ["b"],
      progress: 68,
    },
    { id: "g", group: "Production", label: "Installation", owner: "Ola", start: at(3), end: at(8), after: ["e", "f"] },
    { id: "h", group: "Production", label: "Walkthrough", owner: "Sol", start: at(9), end: at(10), after: ["g"] },
    {
      id: "i",
      group: "Publicity",
      label: "Gallery guide",
      owner: "Luz",
      start: at(-5),
      end: at(4),
      after: ["d"],
      progress: 76,
    },
    { id: "j", group: "Publicity", label: "Press preview", owner: "Jan", start: at(7), end: at(8), after: ["i"] },
    { id: "k", group: "Publicity", label: "Opening", owner: "Nora", start: at(12), after: ["h", "j"] },
  ]);
  return <ProjectTimeline label="Exhibition opening" now={`${today()}T11:30`} steps={steps} onChange={set} />;
}
