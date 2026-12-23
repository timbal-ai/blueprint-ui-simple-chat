import { VISIT_STATES, VISITS, ENGINEER_ROWS, visitPath } from "@/gallery/screens/visits-data";
import { addDays, today } from "@/house/format";
import { SideScroll } from "@/house/layout/side-scroll";
import { ResourceTimeline } from "@/house/time/resource-timeline";

/** Four engineers over two weeks: what is over, who is on site and what still waits for a key. */
export default function ResourceTimelineSample() {
  return (
    <SideScroll aria-label="Visits by engineer">
      <div className="min-w-2xl">
        <ResourceTimeline
          label="Visits by engineer"
          rowsLabel="Engineer"
          rows={ENGINEER_ROWS}
          items={VISITS.map((visit) => ({ id: visit.id, row: visit.engineer, start: visit.start, end: visit.end, label: visit.job, meta: visit.site, state: visit.state }))}
          states={VISIT_STATES}
          from={addDays(today(), -3)}
          days={14}
          now={`${today()}T09:00`}
          itemHref={visitPath}
        />
      </div>
    </SideScroll>
  );
}
