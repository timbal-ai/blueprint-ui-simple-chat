import { useState } from "react";
import { InterviewLoopBuilder, type Interview } from "@/house/planning/interview-loop-builder";

const starts = ["14:00","14:30","15:00","15:30"].map(time => `2026-03-18T${time}:00Z`);
export default function InterviewLoopBuilderSample() {
  const [start,setStart] = useState(starts[0]);
  const [sessions,setSessions] = useState<Interview[]>([
    { id: "intro", label: "Role overview", interviewer: "Alex Lago", zone: "Europe/Madrid", duration: 30, busy: [] },
    { id: "review", label: "Portfolio review", interviewer: "Maria Lin", zone: "America/New_York", duration: 45, busy: [{ start: starts[1], end: starts[2] }] },
    { id: "team", label: "Meet the team", interviewer: "Dan Ray", zone: "Europe/London", duration: 30, busy: [] },
  ]);
  return <InterviewLoopBuilder className="mx-auto max-w-2xl" candidate="Lena Vale" zone="Europe/Lisbon" start={start} starts={starts} sessions={sessions} onSave={(next,order) => { setStart(next); setSessions(order); }} />;
}
