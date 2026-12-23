import { Link } from "react-router-dom";

import { Building } from "@/house/icons";
import { ActivityTimeline } from "@/house/record/activity-timeline";
import { RecordPage, RecordRows, RecordSection } from "@/house/record/record-page";
import { StateMark } from "@/house/state/state-mark";

const ROOMS = [
  { id: "yard", label: "Yard", detail: "Open air", value: "1,200 m²" },
  { id: "workshop", label: "Workshop", detail: "Two bays, a 5 t crane", value: "340 m²" },
  { id: "office", label: "Office", detail: "Counter and two desks", value: "60 m²" },
];

/**
 * The simple form, written with the fewest props: a title with its glyph, its
 * state and one line, two sections, the history last. The whole screens show
 * the three forms on a page: a machine (simple), a technician (dense) and a
 * machine edited (technical).
 */
export default function RecordPageSample() {
  return (
    <div className="flex flex-col gap-8">
      <p className="text-body text-ink-secondary">
        The three forms, whole:{" "}
        <Link className="text-brand-ink hover:underline" to="/gallery/screens/fleet/th-07">
          a machine
        </Link>
        ,{" "}
        <Link className="text-brand-ink hover:underline" to="/gallery/screens/people/p-014">
          a technician
        </Link>
        ,{" "}
        <Link className="text-brand-ink hover:underline" to="/gallery/screens/fleet/ex-12/edit">
          a machine edited
        </Link>
        .
      </p>
      <RecordPage
        title="Huesca depot"
        headingAs="h2"
        media={<Building />}
        state={<StateMark tone="success">Open</StateMark>}
        line="Plant hire · 14 machines · Mon to Sat, 7:00 to 19:00"
        notice="The yard closes at 13:00 on Dec 24 and Dec 31: move the returns booked after it."
        history={
          <ActivityTimeline
            label="What happened at the Huesca depot"
            events={[
              { id: "a", at: "2026-11-03T09:00:00", title: "The workshop's second bay opened" },
              { id: "b", at: "2024-03-01T08:00:00", title: "Depot opened" },
            ]}
          />
        }
      >
        <RecordSection title="Rooms" flush>
          <RecordRows rows={ROOMS} />
        </RecordSection>
        <RecordSection title="Opening hours" fold={{ chips: ["Monday to Friday", "Saturday", "Holidays"] }}>
          <RecordRows
            columns
            rows={[
              { id: "week", label: "Monday to Friday", value: "7:00 to 19:00" },
              { id: "sat", label: "Saturday", value: "8:00 to 13:00" },
              { id: "hol", label: "Holidays", value: "Closed" },
            ]}
          />
        </RecordSection>
      </RecordPage>
    </div>
  );
}
