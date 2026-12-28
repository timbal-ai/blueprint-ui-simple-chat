import { SAMPLE_LAND, VANS } from "@/gallery/house/dotted-map-data";
import { useExampleLook } from "@/gallery/look-switch";
import { StartPage } from "@/house/agent/start-page";
import { DottedMap } from "@/house/figures/dotted-map";
import { SplitBar } from "@/house/figures/marks";
import { MetricStrip } from "@/house/figures/metric-strip";
import { moneyShort, num, pct } from "@/house/format";
import { Cell, Row } from "@/house/layout/grid";
import { Panel, SectionHeading } from "@/house/layout/panel";
import { GroupedList } from "@/house/list/grouped-list";
import { ActivityTimeline } from "@/house/record/activity-timeline";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";

import { DEPOTS, FLEET_FEED, FLEET_WAITING, RENT_TREND } from "./rental-data";

/**
 * A rental firm with several areas: the person arrives to know what needs
 * them and what the system did overnight. The question leads because most of
 * what they ask has no screen ("which 5 t diggers are free on Monday?").
 *
 * @job See what needs a person today, and open it.
 * @why Occupancy under 60 % is the day's call: it decides whether the desk chases quotes or returns.
 * @see The vans on the road and the four requests nobody has answered.
 * @act Open a request.
 */
export default function RentalStart() {
  useExampleLook({ accent: "#d9720f", nav: "rail", rail: "navy", corners: "soft" });
  const live = VANS.filter((van) => van.live);
  const first = live[0]!;
  return (
    <PageBody width="full">
      <ScreenHeader
        status={
          <MetricStrip
            size="compact"
            label="The fleet today"
            metrics={[
              { label: "Out on hire", value: pct(0.54), hint: "121 of 224 machines" },
              { label: "Hire this month", value: moneyShort(96_820), spark: RENT_TREND },
              { label: "Free", value: num(38), hint: "9 of them reserved from Monday" },
              { label: "In the workshop", value: num(11) },
            ]}
          />
        }
      />
      <StartPage
        opening="ask"
        name="Lucas"
        line="Four requests need you, and five vans are out."
        ask="Ask about the fleet: “which diggers are free on Monday?”"
        waiting={[
          { label: "Requests to answer", count: 4, to: "/gallery/screens/approvals" },
          { label: "Returns to check", count: 2, to: "/gallery/screens/fleet" },
          { label: "Drafts to send", count: 3, to: "/gallery/screens/quote" },
        ]}
        scene={
          <DottedMap
            outline={SAMPLE_LAND}
            points={VANS}
            callout={{ pointId: first.id, title: first.where, detail: `${first.name} · ${first.since}` }}
            crop={{ zoom: 1.5, aspect: 1.25 }}
            fade="top-right"
            pitch={5}
            label={`${num(live.length)} vans on the road`}
            captionClassName="pr-(--sheet-pad)"
            className="w-full"
          />
        }
      >
        <Row>
          <Cell span={7}>
            <Panel title="Needs a person" href="/gallery/screens/approvals" hint="Entry, stock, credit and transport run on their own. Here is only what needs judgement.">
              <GroupedList groups={FLEET_WAITING} rowHref={() => "/gallery/screens/approvals"} className="px-2 pb-2" />
            </Panel>
          </Cell>
          <Cell span={5}>
            <Panel title="Done for you" aside="23 tasks today">
              <div className="px-4 pb-4">
                <ActivityTimeline label="What the system did" events={FLEET_FEED} visible={5} compact />
              </div>
            </Panel>
          </Cell>
        </Row>
        <SectionHeading title="Depots" />
        <Row>
          {DEPOTS.map((depot) => (
            <Cell key={depot.id} span={3}>
              <Panel title={depot.name} href="/gallery/screens/fleet">
                <div className="flex flex-col gap-3 px-4 pb-4">
                  <span className="text-2xl tabular-nums text-ink">{pct(depot.out)}</span>
                  <SplitBar parts={depot.split} />
                  <span className="text-xs text-ink-secondary tabular-nums">{num(depot.units)} machines · {num(depot.free)} free</span>
                </div>
              </Panel>
            </Cell>
          ))}
        </Row>
      </StartPage>
    </PageBody>
  );
}
