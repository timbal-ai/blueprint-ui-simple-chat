import { Timeline, type TimelineEvent } from "@/stacks/ui/timeline";
import { Check, FileText, Mail, Send, TriangleAlert } from "@/house/icons";

// Newest first. Events in a row with the same `day` share one day label.
const EVENTS: TimelineEvent[] = [
  {
    id: "paid",
    day: "Today",
    time: "10:42 AM",
    title: "Payment of $4,200.00 received",
    body: "Visa ending in 4242 · Northwind Traders",
    icon: <Check />,
    tone: "success",
  },
  { id: "reminder", day: "Today", time: "9:05 AM", title: "Reminder sent to Dana Whitfield", icon: <Mail /> },
  {
    id: "declined",
    day: "Mar 12",
    time: "4:18 PM",
    title: "Card declined",
    body: "The bank declined the charge, and the customer was asked to update the card.",
    icon: <TriangleAlert />,
    tone: "danger",
  },
  {
    id: "sent",
    day: "Mar 6",
    time: "2:30 PM",
    title: "Invoice INV-2041 sent",
    icon: <Send />,
    attachments: [{ name: "INV-2041.pdf", meta: "240 KB" }],
  },
  { id: "created", day: "Mar 6", time: "2:12 PM", title: "Invoice created by Clara Sutton", icon: <FileText /> },
];

export default function TimelineSample() {
  return <Timeline className="w-full max-w-md" aria-label="Invoice INV-2041 activity" events={EVENTS} visible={4} />;
}
