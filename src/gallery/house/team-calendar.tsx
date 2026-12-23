import { useState } from "react";
import { addDays, today } from "@/house/format";
import { monday } from "@/house/planning/schedule";
import { TeamCalendar, type TeamMeeting, type SharedWeekProps } from "@/house/planning/team-calendar";

const members = ["Mira Sol", "Dan Grey", "Liv Noor", "Max Vela"].map((name, i) => ({ id: name, name, role: i === 0 ? "Host" : undefined }));
const from = monday(today());
const events: SharedWeekProps["events"] = Array.from({ length: 5 }, (_, i) =>
  members.flatMap(({ id }, j) => {
    const date = addDays(from, i);
    const item = (a: number, b: number, title: string, kind: "focus" | "meeting" | "away" = "meeting") => ({
      date,
      people: [id],
      from: a,
      to: b,
      title,
      kind,
    });
    return [
      item(540, 570, "Huddle"),
      item(570 + 30 * j, 630 + 30 * j, ["Proofs", "Critique", "Pricing", "Photos"][j], j % 2 ? "meeting" : "focus"),
      item(
        780 + 30 * (j % 3),
        840 + 30 * (j % 3),
        ["Editing", "Demo", "Review", "Notes"][j],
        j % 2 ? "focus" : "meeting",
      ),
      item(930 + (i % 3) * 15, 1020, "Production", j === 2 ? "away" : "meeting"),
    ];
  }),
).flat();

export default function TeamCalendarSample() {
  const [bookings, setBookings] = useState<TeamMeeting[]>([]);
  return (
    <TeamCalendar
      label="Design team"
      from={from}
      zone="Lisbon"
      venue="Video call · Design room"
      start={540}
      end={1020}
      members={members}
      now={{ date: from, minute: 650 }}
      events={[...events, ...bookings.map((b) => ({ ...b, kind: "meeting" as const }))]}
      onMeet={(b) => setBookings([...bookings, b])}
    />
  );
}
