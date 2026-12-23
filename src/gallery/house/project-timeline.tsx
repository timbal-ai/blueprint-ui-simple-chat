import { addDays, today } from "@/house/format";
import { monday } from "@/house/planning/schedule";
import { ProjectTimeline } from "@/house/planning/project-timeline";

const at = (n: number) => addDays(monday(today()),n);
export default function ProjectTimelineSample() {
  return <ProjectTimeline label="Exhibition opening" now={`${today()}T11:30`} steps={[
    { id: "a", label: "Floor plan", owner: "Nora", start: at(-1), end: at(1) },
    { id: "b", label: "Lighting", owner: "Jin", start: at(2), end: at(3), after: ["a"] },
    { id: "c", label: "Installation", owner: "Max", start: at(2), end: at(4), after: ["a"] },
    { id: "d", label: "Walkthrough", owner: "Sol", start: at(5), end: at(5), after: ["b","c"] },
    { id: "e", label: "Opening", owner: "Nora", start: at(6), after: ["d"] },
  ]} />;
}
