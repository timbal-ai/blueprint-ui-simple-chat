import { useNavigate } from "react-router-dom";

import { useExampleLook } from "@/gallery/look-switch";
import { StartPage } from "@/house/agent/start-page";
import { TargetBars } from "@/house/charts/target-bars";
import { TimeChart } from "@/house/charts/time-chart";
import { money, moneyShort, num } from "@/house/format";
import { Cell, Row } from "@/house/layout/grid";
import { Panel, SectionHeading } from "@/house/layout/panel";
import { SideScroll } from "@/house/layout/side-scroll";
import { GroupedList } from "@/house/list/grouped-list";
import { ContactCard } from "@/house/record/contact-card";
import { ResourceTimeline } from "@/house/time/resource-timeline";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { Button } from "@/stacks/ui/button";

import { CASH, CASH_FROM, DELIVERIES, DELIVERY_FROM, DELIVERY_STATES, HOURS, LOW, PROJECT_ROWS, TO_INVOICE } from "./studio-data";

/**
 * An architecture practice on a Monday, half an hour for three calls: whom to
 * ring, what to invoice and which project eats its hours. The bank balance
 * ahead is the picture, because it says how much any of it matters this week.
 *
 * @job Decide the week's calls and invoices.
 * @see Where the balance goes if nobody pays, and the client who owes the most.
 * @act Ring the first client.
 */
export default function StudioStart() {
  useExampleLook({ accent: "#3a3f4b", nav: "top", rail: "white", corners: "tight" });
  const navigate = useNavigate();
  return (
    <PageBody width="full">
      <ScreenHeader description="Week 53" actions={<Button size="sm" onClick={() => navigate("/gallery/screens/projects")}>New invoice</Button>} />
      <StartPage
        opening="split"
        name="Ana"
        line={`The balance touches ${money(LOW.value)} on ${LOW.label} unless Serrano pays.`}
        waiting={[
          { label: "Clients to ring", count: 3, to: "/gallery/screens/contacts" },
          { label: "Lines to invoice", count: 7, to: "/gallery/screens/quote" },
          { label: "Projects over hours", count: 2, to: "/gallery/screens/projects" },
        ]}
        first={
          <ContactCard
            name="Pablo Serrano"
            role={`Owes ${money(67_200)} for 92 days`}
            company="Serrano Group"
            email="pablo@serrano.example"
            phone="+34 600 555 014"
            location="Castellón"
            onEmail={() => window.location.assign("mailto:pablo@serrano.example")}
            onCall={() => window.location.assign("tel:+34600555014")}
          />
        }
        scene={<TimeChart title="In the bank" note="With what is due, eight weeks ahead" points={CASH} forecastFrom={CASH_FROM} format={money} formatAxis={moneyShort} height={280} />}
      >
        <Row>
          <Cell span={5}>
            <Panel title="Ready to invoice" href="/gallery/screens/quote" aside={money(74_550)}>
              <GroupedList groups={TO_INVOICE} rowHref={() => "/gallery/screens/quote"} className="px-2 pb-2" />
            </Panel>
          </Cell>
          <Cell span={7}><TargetBars title="Hours against budget" note="The four closest to it" format={num} rows={HOURS} /></Cell>
        </Row>
        <SectionHeading title="Deliveries" />
        <SideScroll aria-label="Deliveries by project">
          <div className="min-w-3xl">
            <ResourceTimeline label="Deliveries by project" rowsLabel="Project" rows={PROJECT_ROWS} items={DELIVERIES} states={DELIVERY_STATES} from={DELIVERY_FROM} days={21} now={`${DELIVERY_FROM}T09:00`} />
          </div>
        </SideScroll>
      </StartPage>
    </PageBody>
  );
}
