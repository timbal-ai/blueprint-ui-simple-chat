import { useState } from "react";

import { ScheduleScreen } from "@/archetypes/schedule";
import { DetailList } from "@/blocks/record-sheet/detail-list";
import { RecordSheet } from "@/blocks/record-sheet/record-sheet";
import type { ScheduleEvent } from "@/blocks/schedule/layout";
import { Schedule } from "@/blocks/schedule/schedule";
import { addDays, formatLongDay, formatTime, isSameDay, startOfWeek } from "@/lib/dates";
import { ScreenHeader } from "@/shell/screen-header";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Plus } from "@/ui/icons";
import { toast } from "@/ui/toast-store";
import type { Tone } from "@/ui/tone";

type Kind = "first" | "followup" | "blocked";

interface Booking extends ScheduleEvent {
  kind: Kind;
  client?: string;
  room: string;
}

const KIND: Record<Kind, { label: string; tone: Tone }> = {
  first: { label: "First visit", tone: "info" },
  followup: { label: "Follow-up", tone: "success" },
  blocked: { label: "Blocked", tone: "neutral" },
};

/** [weekday 0–4, start hour, start minute, minutes, kind, client, room] */
const ROWS: [number, number, number, number, Kind, string, string][] = [
  [0, 9, 0, 60, "first", "M. Okafor", "Room 1"],
  [0, 10, 30, 45, "followup", "L. Chen", "Room 2"],
  [0, 13, 0, 60, "blocked", "", "Room 1"],
  [1, 9, 30, 60, "first", "R. Silva", "Room 1"],
  [1, 11, 0, 45, "followup", "A. Novak", "Room 1"],
  [1, 15, 0, 45, "followup", "J. Park", "Room 2"],
  [2, 9, 0, 45, "followup", "D. Meyer", "Room 2"],
  [2, 10, 0, 60, "first", "S. Haddad", "Room 1"],
  [2, 10, 30, 60, "first", "E. Costa", "Room 2"],
  [2, 14, 0, 45, "followup", "P. Rossi", "Room 1"],
  [3, 9, 30, 60, "first", "T. Ito", "Room 1"],
  [3, 13, 0, 180, "blocked", "", "Room 2"],
  [4, 11, 0, 45, "followup", "K. Brandt", "Room 1"],
  [4, 16, 0, 60, "first", "N. Petrov", "Room 2"],
];

function bookingsFor(now: Date): Booking[] {
  const monday = startOfWeek(now);
  return ROWS.map(([weekday, hour, minute, minutes, kind, client, room], index) => {
    const start = addDays(monday, weekday);
    start.setHours(hour, minute, 0, 0);
    return {
      id: `booking-${index + 1}`,
      title: kind === "blocked" ? "Blocked" : `${KIND[kind].label}: ${client}`,
      start,
      end: new Date(start.getTime() + minutes * 60_000),
      tone: KIND[kind].tone,
      kind,
      client: client || undefined,
      room,
    };
  });
}

/**
 * Bookings: the week's appointments. Press a free slot to book it, press an
 * appointment to open it; day, week and month are the same calendar.
 *
 * @job        see what is booked and put a new appointment in a free slot
 * @archetype  schedule
 * @why        an appointment is a time first, so the calendar is the screen and the list is only its phone form
 */
export default function BookingsPage() {
  const [now] = useState(() => new Date());
  const [bookings] = useState(() => bookingsFor(now));
  const [openId, setOpenId] = useState<string | null>(null);
  const open = bookings.find((booking) => booking.id === openId) ?? null;
  const today = bookings.filter((booking) => booking.kind !== "blocked" && isSameDay(booking.start, now)).length;

  return (
    <>
      <ScreenHeader
        description={`Demo data · ${today} today · ${bookings.filter((booking) => booking.kind !== "blocked").length} this week`}
        actions={
          <Button variant="primary" onClick={() => toast({ title: "New booking" })}>
            <Plus />
            <span className="max-sm:hidden">New booking</span>
          </Button>
        }
      />
      <ScheduleScreen>
        <Schedule
          label="Bookings"
          events={bookings}
          now={now}
          dayStart={8}
          dayEnd={19}
          onEventOpen={(booking) => setOpenId(booking.id)}
          onSlotSelect={({ start }) => toast({ title: "New booking", description: `${formatLongDay(start)}, ${formatTime(start)}` })}
          empty={{ title: "Nothing booked this week" }}
        />
      </ScheduleScreen>
      <RecordSheet
        open={open !== null}
        onOpenChange={(next) => !next && setOpenId(null)}
        title={open?.client ?? open?.title ?? ""}
        subtitle={open ? `${formatLongDay(open.start)}, ${formatTime(open.start)} – ${formatTime(open.end)}` : undefined}
        status={open ? <Badge tone={KIND[open.kind].tone}>{KIND[open.kind].label}</Badge> : undefined}
        size="md"
        footer={
          open && open.kind !== "blocked" ? (
            <>
              <Button variant="danger" onClick={() => toast({ title: "Booking cancelled" })}>
                Cancel booking
              </Button>
              <Button onClick={() => toast({ title: "Pick a new time" })}>Reschedule</Button>
            </>
          ) : undefined
        }
      >
        {open ? (
          <DetailList
            items={[
              { label: "Room", value: open.room },
              { label: "Duration", value: `${Math.round((open.end.getTime() - open.start.getTime()) / 60_000)} min` },
              { label: "Client", value: open.client },
            ]}
          />
        ) : null}
      </RecordSheet>
    </>
  );
}
