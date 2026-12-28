import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useExampleLook } from "@/gallery/look-switch";
import { StartPage } from "@/house/agent/start-page";
import { WaterfallChart } from "@/house/figures/waterfall-chart";
import { money, num } from "@/house/format";
import { Cell, Row } from "@/house/layout/grid";
import { Panel } from "@/house/layout/panel";
import { FlowStrip } from "@/house/list/flow-strip";
import { GroupedList } from "@/house/list/grouped-list";
import { PurchaseOrderMatch } from "@/house/money/purchase-order-match";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { Button } from "@/stacks/ui/button";

import { GRAVEL, INVOICE_STEPS, INVOICES_BY_STEP, MONTH_STEPS } from "./payables-data";

/**
 * Supplier invoices, paid every Thursday. The way from the inbox to the bank
 * is the picture: where the invoices are stuck decides what is checked first.
 * The one billed for more than arrived is open, so it is settled from here.
 *
 * @job Clear what stops Thursday's payment.
 * @see What was ordered, what arrived and what is billed.
 * @act Release what arrived and hold the rest.
 */
export default function PayablesStart() {
  useExampleLook({ accent: "#5b5bf0", nav: "rail", rail: "light", corners: "tight" });
  const navigate = useNavigate();
  const [step, setStep] = useState("check");
  const [released, setReleased] = useState(0);
  return (
    <PageBody width="full">
      <ScreenHeader actions={<Button size="sm" onClick={() => navigate("/gallery/screens/approvals")}>Schedule the run</Button>} />
      <StartPage
        opening="scene"
        name="Nuria"
        line={`${money(23_833)} leaves on Thursday, and three invoices need your eyes first.`}
        scene={<FlowStrip label="From the inbox to the bank" steps={INVOICE_STEPS} active={[step]} onPick={(id) => setStep(id ?? "check")} />}
      >
        <Row>
          <Cell span={4}>
            <Panel title={INVOICE_STEPS.find(({ id }) => id === step)?.title ?? ""} aside={num(INVOICE_STEPS.find(({ id }) => id === step)?.count ?? 0)}>
              <GroupedList groups={INVOICES_BY_STEP[step] ?? []} rowHref={() => "/gallery/screens/approvals/PO-2291"} className="px-2 pb-2" />
            </Panel>
          </Cell>
          <Cell span={8}>
            <PurchaseOrderMatch
              label="Coldwell Aggregates"
              documents={["PO-2284 · Dec 2", "Signed on site · Dec 14", "CA-771 · Due Thursday"]}
              line={{ ...GRAVEL, ordered: GRAVEL.ordered - released, received: GRAVEL.received - released, billed: GRAVEL.billed - released }}
              onRelease={({ units }) => setReleased(released + units)}
            />
          </Cell>
        </Row>
        <WaterfallChart {...MONTH_STEPS} />
      </StartPage>
    </PageBody>
  );
}
