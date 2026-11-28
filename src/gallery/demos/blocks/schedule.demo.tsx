import { Schedule } from "@/blocks/schedule/schedule";
import type { ScheduleEvent } from "@/blocks/schedule/layout";
import type { Demo } from "@/gallery/demo";
import { formatTime } from "@/lib/dates";
import { toast } from "@/ui/toast-store";
import type { Tone } from "@/ui/tone";

/** "Now" is pinned so the captures do not change from one day to the next. */
const NOW = new Date(2026, 10, 25, 10, 40);
const at = (day: number, hour: number, minute = 0) => new Date(2026, 10, day, hour, minute);

const event = (id: number, title: string, day: number, from: [number, number], to: [number, number], tone?: Tone): ScheduleEvent => ({
  id: `event-${id}`,
  title,
  start: at(day, ...from),
  end: at(day, ...to),
  tone,
});

const EVENTS: ScheduleEvent[] = [
  event(1, "Opening checks", 23, [8, 0], [8, 30], "neutral"),
  event(2, "First visit: M. Okafor", 23, [9, 0], [10, 0]),
  event(3, "Follow-up: L. Chen", 23, [9, 30], [10, 15], "success"),
  event(4, "Team review", 23, [13, 0], [14, 0], "neutral"),
  event(5, "First visit: R. Silva", 24, [10, 0], [11, 0]),
  event(6, "Follow-up: A. Novak", 24, [11, 30], [12, 0], "success"),
  event(7, "Supplier call", 24, [15, 0], [15, 45], "warning"),
  event(8, "Follow-up: J. Park", 25, [9, 0], [9, 45], "success"),
  event(9, "First visit: S. Haddad", 25, [10, 0], [11, 0]),
  event(10, "Lab results", 25, [10, 30], [11, 30], "warning"),
  event(11, "Walk-in", 25, [10, 45], [11, 15], "danger"),
  event(12, "Follow-up: D. Meyer", 25, [14, 0], [14, 45], "success"),
  event(13, "First visit: T. Ito", 26, [9, 30], [10, 30]),
  event(14, "Training", 26, [13, 0], [16, 0], "neutral"),
  event(15, "Follow-up: P. Rossi", 27, [11, 0], [11, 45], "success"),
  event(16, "First visit: K. Brandt", 27, [16, 0], [17, 0]),
  { id: "event-17", title: "Equipment service", start: at(26, 0), end: at(27, 0), allDay: true, tone: "warning" },
  event(18, "First visit: E. Costa", 25, [16, 0], [17, 0]),
  event(19, "Inventory", 10, [9, 0], [12, 0], "neutral"),
  event(20, "First visit: N. Petrov", 12, [10, 0], [11, 0]),
];

const open = (item: ScheduleEvent) => toast({ title: item.title, description: `${formatTime(item.start)} – ${formatTime(item.end)}` });
const propose = ({ start }: { start: Date }) => toast({ title: "New event", description: formatTime(start) });

const demo: Demo = {
  title: "Schedule",
  summary: "See what happens when: day, week and month, with overlaps, all-day events and the time line.",
  states: [
    { id: "week", label: "Week", height: 640, render: () => <Schedule label="Appointments" events={EVENTS} now={NOW} onEventOpen={open} onSlotSelect={propose} /> },
    { id: "day", label: "Day", height: 640, render: () => <Schedule label="Appointments" events={EVENTS} now={NOW} defaultView="day" onEventOpen={open} onSlotSelect={propose} /> },
    { id: "month", label: "Month", height: 640, render: () => <Schedule label="Appointments" events={EVENTS} now={NOW} defaultView="month" onEventOpen={open} /> },
    { id: "loading", label: "Loading", height: 420, render: () => <Schedule label="Appointments" events={[]} now={NOW} loading /> },
    { id: "empty", label: "Empty: still a calendar", height: 420, render: () => <Schedule label="Appointments" events={[]} now={NOW} empty={{ title: "Nothing booked this week" }} /> },
    {
      id: "error",
      label: "Error",
      height: 360,
      render: () => <Schedule label="Appointments" events={[]} now={NOW} error={{ message: "The schedule could not be loaded.", onRetry: () => undefined }} />,
    },
  ],
};

export default demo;
