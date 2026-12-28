import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { dayMonth, money, num, pctMoved } from "@/house/format";
import { Wallet } from "@/house/icons";
import { readAddress } from "@/house/list/table-address";
import { shownRows } from "@/house/list/table-filter";
import { RecordPage, RecordRows, RecordSection, RecordState } from "@/house/record/record-page";
import { FactRow, FactsGroup } from "@/house/record/record-fields";
import { HeaderActions } from "@/house/menu/header-actions";
import { payTotals, type PayLine } from "@/house/record/pay-statement-model";
import { useApiQuery } from "@/lib/api/use-api-query";
import { neighbours, useRecordReturn } from "@/lib/list-return";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";

import { recordSteps } from "./record-list";
import { changeOf, PAYROLL, STATEMENT_SEARCH, STATEMENT_SORT, STATEMENT_VIEWS, statementPath, type Statement } from "./payroll-data";

const rowsOf = (lines: PayLine[]) =>
  lines.map((line) => ({
    id: line.id,
    label: line.label,
    detail: line.note,
    value: money(line.amount, true),
    end: line.changed ? <span className="text-xs text-ink-tertiary">Changed</span> : undefined,
  }));

/**
 * One person's December payslip on its own page, opened from the run: net,
 * gross and deductions read first, then each line, the employer's part folded
 * away; the payslips before and after it in the run's order are one step
 * away, and the way back finds the run as it was left.
 *
 * @job Check one person's pay before the run goes.
 * @see Net pay, and the lines that changed.
 * @act Step to the next payslip.
 */
export default function PayslipScreen() {
  const { id = "s-2" } = useParams();
  const navigate = useNavigate();
  const way = useRecordReturn(PAYROLL);
  const statement = useApiQuery<Statement>(`/api/gallery/statements/${encodeURIComponent(id)}`);
  const run = useApiQuery<Statement[]>("/api/gallery/statements");
  const steps = useMemo(() => {
    const address = readAddress(new URLSearchParams(way.search), { defaultView: "all" });
    const sortBy = address.sort && Object.hasOwn(STATEMENT_SORT, address.sort.id) ? STATEMENT_SORT[address.sort.id] : undefined;
    const order = shownRows(run.data ?? [], { ...address, search: STATEMENT_SEARCH, views: STATEMENT_VIEWS, sortBy });
    return neighbours(order, (row) => row.id === id);
  }, [run.data, way.search, id]);

  return (
    <PageBody width="full">
      <ScreenHeader
        back={{ to: way.back, label: "Payroll" }}
        title={statement.data?.name}
        actions={<HeaderActions step={way.state && recordSteps(steps, statementPath, way.state)} />}
      />
      <RecordState query={statement} aside missing={{ title: "Not in this run", description: "This payslip is not in December's run.", action: { label: "Back to payroll", onClick: () => navigate(way.back) } }}>
        {(slip) => {
          const totals = payTotals(slip.earnings, slip.deductions, slip.employer);
          const moved = changeOf(slip);
          return (
            <RecordPage
              title={slip.name}
              media={<Wallet />}
              line={slip.role}
              figures={[
                { label: "Net pay", value: money(totals.net, true), hint: moved ? `${pctMoved(moved)} on November` : undefined },
                { label: "Gross pay", value: money(totals.gross, true) },
                { label: "Deductions", value: money(totals.taken, true) },
              ]}
              aside={
                <>
                  <FactsGroup title="Pay">
                    <FactRow label="Period">December 2026</FactRow>
                    <FactRow label="Paid on">{dayMonth("2026-12-30")}</FactRow>
                    <FactRow label="Hours">{num(slip.hours)}</FactRow>
                  </FactsGroup>
                  <FactsGroup title="Cost to the company">
                    <FactRow label="Gross and employer">{money(totals.cost, true)}</FactRow>
                  </FactsGroup>
                </>
              }
            >
              <RecordSection title="Earnings" flush>
                <RecordRows rows={rowsOf(slip.earnings)} />
              </RecordSection>
              <RecordSection title="Deductions" flush>
                <RecordRows rows={rowsOf(slip.deductions)} />
              </RecordSection>
              <RecordSection title="Paid by the company" description="On top of gross pay, never taken from it." flush fold={{ chips: slip.employer.map((line) => line.label) }}>
                <RecordRows rows={rowsOf(slip.employer)} />
              </RecordSection>
            </RecordPage>
          );
        }}
      </RecordState>
    </PageBody>
  );
}
