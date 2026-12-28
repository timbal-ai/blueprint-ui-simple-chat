import { today } from "@/house/format";
import { PageState } from "@/house/layout/page-state";
import { PillMenu } from "@/house/report/pill-menu";
import { REPORT_PARAMS, sanitize, type ReportState } from "@/house/report/report-model";
import { ReportView } from "@/house/report/report-view";
import { useApiQuery } from "@/lib/api/use-api-query";
import { useUrlState } from "@/lib/use-url-state";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";

import { VISIT_REPORT, VISIT_REPORT_DEFAULTS, VISIT_REPORT_VIEWS, type VisitLogEntry } from "./visit-report-data";

const isView = (state: ReportState, view: Partial<ReportState>) => {
  const wanted = { ...VISIT_REPORT_DEFAULTS, ...view };
  return state.dim === wanted.dim && state.split === wanted.split && state.chart === wanted.chart && state.metrics.join() === wanted.metrics.join();
};

/**
 * The shelf's report screen: the visits' log explored on its own route. The
 * pills say the view, the period, the comparison and the filters; the chart
 * sits over its table; the state lives in the address, so a report is linked
 * as it was left. The header says how the figures are made.
 *
 * @job Read where the engineers' hours go.
 * @see The chart of the period against the one before.
 * @act Change the period.
 */
export default function VisitReportScreen() {
  const log = useApiQuery<VisitLogEntry[]>("/api/gallery/visit-log");
  const { state: raw, setState } = useUrlState(REPORT_PARAMS, VISIT_REPORT_DEFAULTS);
  const state = sanitize(VISIT_REPORT, raw, VISIT_REPORT_DEFAULTS);
  const view = VISIT_REPORT_VIEWS.find((item) => isView(state, item.state));

  return (
    <PageBody width="full">
      <ScreenHeader hint="A visit counts on the day it ended. Hours are the engineer's time on site; travel is not counted." />
      <PageState query={log} skeleton="report" empty={{ title: "No visits logged yet" }} isEmpty={(rows) => rows.length === 0}>
        {(facts) => (
          <ReportView
            dataset={VISIT_REPORT}
            facts={facts}
            state={state}
            onChange={setState}
            today={today()}
            defaultPeriod={VISIT_REPORT_DEFAULTS.period}
            start={
              <PillMenu
                label={view?.label ?? "Custom view"}
                triggerLabel="Views"
                width={240}
                groups={[{ label: "Views", items: VISIT_REPORT_VIEWS.map((item) => ({ id: item.id, label: item.label, onSelect: () => setState({ ...VISIT_REPORT_DEFAULTS, ...item.state }) })) }]}
              />
            }
          />
        )}
      </PageState>
    </PageBody>
  );
}
