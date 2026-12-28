import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useExampleLook } from "@/gallery/look-switch";
import { StartPage } from "@/house/agent/start-page";
import { GoalRings } from "@/house/charts/goal-rings";
import { HourHeatmap } from "@/house/charts/hour-heatmap";
import { num } from "@/house/format";
import { Cell, Row } from "@/house/layout/grid";
import { SideScroll } from "@/house/layout/side-scroll";
import { advanceQueue } from "@/house/planning/capacity";
import { ServiceWalkInQueue } from "@/house/planning/service-walk-in-queue";
import { ResourceTimeline } from "@/house/time/resource-timeline";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { Button } from "@/stacks/ui/button";

import { ARRIVALS, AXIS_FROM, CLINIC_GOALS, DESKS, ROOM_ROWS, SLOTS, TICKETS, VISIT_LOOKS, VISITS_TODAY } from "./clinic-data";

/**
 * The front desk of a clinic with four rooms. The morning has an order of its
 * own, so the rooms by the half hour are the picture: who is in, who is next
 * and where a walk-in fits.
 *
 * @job Keep the morning running and fit the walk-ins.
 * @see The room that runs late and the first free half hour.
 * @act Call the next person.
 */
export default function ClinicStart() {
  useExampleLook({ accent: "#0a9a94", nav: "rail", rail: "tint", corners: "soft" });
  const navigate = useNavigate();
  const [queue, setQueue] = useState(DESKS);
  return (
    <PageBody width="full">
      <ScreenHeader description="31 booked today" actions={<Button size="sm" onClick={() => navigate("/gallery/screens/visits")}>New appointment</Button>} />
      <StartPage
        opening="scene"
        name="Irene"
        line="Room 2 runs fifteen minutes late. The first gap is at 11:30, in room 4."
        waiting={[
          { label: "Walk-ins", count: queue.waiting.length, to: "/gallery/screens/visits" },
          { label: "Results to send", count: 5, to: "/gallery/screens/visit-hours" },
        ]}
        scene={
          <SideScroll aria-label="Rooms this morning">
            <div className="min-w-3xl">
              <ResourceTimeline label="Rooms this morning" rowsLabel="Room" rows={ROOM_ROWS} items={VISITS_TODAY} states={VISIT_LOOKS} from={AXIS_FROM} days={SLOTS.length} axis={{ labels: SLOTS }} />
            </div>
          </SideScroll>
        }
      >
        <Row>
          <Cell span={5}>
            <ServiceWalkInQueue
              label="Walk-ins"
              detail="Front desk"
              tickets={TICKETS}
              {...queue}
              onAction={(action) => {
                const next = advanceQueue(queue.counters, queue.waiting, action);
                if (next) setQueue(next);
              }}
            />
          </Cell>
          <Cell span={7}>
            <HourHeatmap title="When people come" note="Last four weeks" rows={ARRIVALS} format={num} />
            <GoalRings title="This week" note="Against what was planned" goals={CLINIC_GOALS} />
          </Cell>
        </Row>
      </StartPage>
    </PageBody>
  );
}
