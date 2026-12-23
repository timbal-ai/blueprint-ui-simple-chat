import { useState } from "react";
import { InterviewLoopBuilder, type Interview } from "@/house/planning/interview-loop-builder";

const starts = ["14:00", "14:30", "15:00", "15:30"].map((time) => `2026-03-18T${time}:00Z`);
export default function InterviewLoopBuilderSample() {
  const [start, setStart] = useState(starts[0]);
  const [sessions, setSessions] = useState<Interview[]>([
    {
      id: "intro",
      label: "Role overview",
      interviewer: "Alex Lago",
      role: "Recruiter",
      zone: "Europe/Madrid",
      duration: 30,
      busy: [],
      available: { start: starts[0], end: starts[2] },
    },
    { id: "rest", label: "Coffee break", interviewer: "", break: true, zone: "Europe/Lisbon", duration: 15, busy: [] },
    {
      id: "review",
      label: "Portfolio review",
      interviewer: "Maria Lin",
      role: "Editor",
      zone: "America/New_York",
      duration: 45,
      busy: [],
      available: { start: starts[1], end: "2026-03-18T16:00Z" },
    },
    {
      id: "team",
      label: "Meet the team",
      interviewer: "Dan Ray",
      role: "Producer",
      zone: "Europe/London",
      duration: 30,
      busy: [],
      available: { start: starts[2], end: "2026-03-18T16:30Z" },
    },
  ]);
  return (
    <InterviewLoopBuilder
      role="Picture editor"
      candidate="Lena Vale"
      zone="Europe/Lisbon"
      start={start}
      starts={starts}
      sessions={sessions}
      onSave={(next, order) => {
        setStart(next);
        setSessions(order);
      }}
    />
  );
}
