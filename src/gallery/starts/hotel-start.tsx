import { useMemo } from "react";
import { useNavigate } from "react-router-dom";

import { useExampleLook } from "@/gallery/look-switch";
import { StartPage } from "@/house/agent/start-page";
import { BarChart } from "@/house/charts/bar-chart";
import { RankChart } from "@/house/charts/rank-chart";
import { PlacePlan } from "@/house/figures/place-plan";
import { num, weekday } from "@/house/format";
import { Lock } from "@/house/icons";
import { Cell, Row } from "@/house/layout/grid";
import { Panel } from "@/house/layout/panel";
import { DocumentList } from "@/house/record/document-list";
import { urlText, useUrlState } from "@/lib/use-url-state";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { Button } from "@/stacks/ui/button";

import { CREW_LOAD, HOTEL_CHECKS, HOTEL_DAYS, hotelLevels, JOB_AT } from "./hotel-data";

/**
 * A hotel's maintenance lead at eight in the morning. They know the building
 * by heart, so the building is the picture: where it is broken, who has it
 * and which rooms cannot be sold tonight, before any list.
 *
 * @job Hand out the morning's repairs.
 * @see The rooms with a job nobody has, and who has the fewest.
 * @act Press a room and open its job.
 */
export default function HotelStart() {
  useExampleLook({ accent: "#0f7892", nav: "top", rail: "sand", corners: "soft" });
  const navigate = useNavigate();
  const { state: { room }, setState } = useUrlState({ room: urlText("room") }, { room: "214" });
  const levels = useMemo(hotelLevels, []);
  const job = JOB_AT[room];
  return (
    <PageBody width="full">
      <ScreenHeader description="3 rooms not sold tonight" actions={<Button size="sm" onClick={() => navigate("/gallery/screens/jobs")}>New repair</Button>} />
      <StartPage
        opening="scene"
        name="Marta"
        line="Three repairs have nobody yet, and room 214 is sold from four o’clock."
        waiting={[
          { label: "To hand out", count: 3, to: "/gallery/screens/jobs" },
          { label: "Stuck", count: 2, to: "/gallery/screens/jobs/figures" },
        ]}
        scene={
          <div className="grid min-w-0 gap-4 @5xl/page:grid-cols-[minmax(0,1fr)_18rem]">
            <PlacePlan label="Rooms of the hotel" levels={levels} selected={room} onSelect={(place) => setState({ room: place.id })} marks={[{ mark: <Lock />, label: "Not sold tonight" }]} />
            {job ? (
              <Panel title={job.where} href="/gallery/screens/jobs/job-1" aside={job.asked}>
                <div className="flex flex-1 flex-col gap-3 px-4 pb-4">
                  <p className="text-body text-ink">{job.what}</p>
                  <p className="text-xs text-ink-secondary">{job.by}</p>
                  <div className="mt-auto flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => navigate("/gallery/screens/jobs/job-1")}>{job.act}</Button>
                  </div>
                </div>
              </Panel>
            ) : (
              <Panel title={`Room ${room}`}>
                <p className="px-4 pb-4 text-body text-ink-secondary">Nothing open here.</p>
              </Panel>
            )}
          </div>
        }
      >
        <Row>
          <Cell span={4}><RankChart title="Jobs each one has" note="A morning holds four" format={num} target={4} rows={CREW_LOAD} /></Cell>
          <Cell span={4}>
            <Panel title="Checks coming up" href="/gallery/screens/jobs">
              <div className="px-4 pb-4"><DocumentList label="Checks of the building" documents={HOTEL_CHECKS} soon={30} /></div>
            </Panel>
          </Cell>
          <Cell span={4}><BarChart title="Reported" note="Last seven days" format={num} labels={HOTEL_DAYS.map(({ date }) => weekday(date))} highlight={6} series={[{ label: "Repairs", values: HOTEL_DAYS.map(({ count }) => count) }]} height={180} /></Cell>
        </Row>
      </StartPage>
    </PageBody>
  );
}
