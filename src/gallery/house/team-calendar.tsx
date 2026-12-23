import { useState } from "react";
import { addDays, today } from "@/house/format";
import { monday } from "@/house/planning/schedule";
import { TeamCalendar, type TeamMember } from "@/house/planning/team-calendar";

const members: TeamMember[] = ["Mira Sol","Dan Grey","Liv Noor"].map((label,i) => ({
  id: label, label,
  days: Array.from({ length: 21 }, (_,j) => {
    const date = addDays(monday(today()),j-7);
    const at = (hour: number) => new Date(`${date}T${String(hour).padStart(2,"0")}:00`).toISOString();
    return { date, slots: [at(10+i),at(13),at(14+i)], events: [
      { start: at(9), kind: "meeting", label: "Team review" },
      { start: at(10+(i+2)%3), kind: "focus", label: ["Prototype", "Field notes", "Research"][i] },
      { start: at(14+(i+1)%3), kind: "meeting", label: ["Critique","Interview","Client call"][i] },
      { start: at(17), kind: "focus" },
    ] };
  }),
}));

export default function TeamCalendarSample() {
  const [bookings,setBookings] = useState<string[]>([]);
  const current = members.map(member => ({ ...member, days: member.days.map(entry => {
    const taken = (slot: string) => bookings.includes(member.id+slot);
    return { ...entry, slots: entry.slots.filter(slot => !taken(slot)), events: [...entry.events,...entry.slots.filter(taken).map(start => ({ start,kind: "meeting" as const,label: "Check-in" }))] };
  }) }));
  return <TeamCalendar label="Design team" duration={30} members={current}
    onBook={(id,slot) => setBookings(list => [...list,id+slot])}
    onCancel={(id,slot) => setBookings(list => list.filter(key => key !== id+slot))} />;
}
