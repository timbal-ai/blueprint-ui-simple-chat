import { SAMPLE_LAND, VANS } from "@/gallery/house/dotted-map-data";
import { StartPage } from "@/house/agent/start-page";
import { DottedMap } from "@/house/figures/dotted-map";
import { Row, Cell } from "@/house/layout/grid";
import { Panel } from "@/house/layout/panel";
import { GroupedList } from "@/house/list/grouped-list";

/** The `ask` opening. The other six, on nine whole starts, are under Example starts in the rail. */
export default function StartPageSample() {
  return (
    <StartPage
      opening="ask"
      name="Lucas"
      line="Two returns came back damaged and one quote runs out today."
      ask="Ask about the fleet: “what is due back today?”"
      waiting={[
        { label: "Returns to check", count: 2, to: "/gallery/screens/fleet" },
        { label: "Quotes to chase", count: 1, to: "/gallery/screens/quote" },
      ]}
      scene={<DottedMap outline={SAMPLE_LAND} points={VANS} crop={{ zoom: 1.5, aspect: 1.25 }} fade="top-right" pitch={5} label="5 vans on the road" className="w-full" />}
    >
      <Row>
        <Cell span={12}>
          <Panel title="Due back today">
            <GroupedList className="px-2 pb-2" rowHref={() => "/gallery/screens/fleet"} groups={[{ id: "noon", label: "Before noon", rows: [{ id: "LD-08", title: "Loader LD-08", description: "Harbour Civils", trailing: "11:00" }, { id: "EX-12", title: "Digger EX-12", description: "Pine Roofing", trailing: "11:30" }] }]} />
          </Panel>
        </Cell>
      </Row>
    </StartPage>
  );
}
