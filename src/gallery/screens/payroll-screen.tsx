import { useState } from "react";

import { ConfirmDialog } from "@/house/confirm/confirm-dialog";
import { dayMonth, money, num, pctMoved, today } from "@/house/format";
import { PageState } from "@/house/layout/page-state";
import { TitleCell } from "@/house/list/cells";
import type { TableColumn } from "@/house/list/table-fit";
import { TablePanel } from "@/house/list/table-panel";
import { useTableAddress } from "@/house/list/use-table-address";
import { HeaderActions } from "@/house/menu/header-actions";
import { apiSend } from "@/lib/api/request";
import { useApiQuery } from "@/lib/api/use-api-query";
import { useListReturn } from "@/lib/list-return";
import { PageFill } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { toast } from "@/house/controls/toast";

import { changeOf, netOf, STATEMENT_SEARCH, STATEMENT_SORT, STATEMENT_VIEWS, statementPath, type Statement } from "./payroll-data";

const COLUMNS: TableColumn<Statement>[] = [
  { id: "name", header: "Person", sortValue: STATEMENT_SORT.name, cell: (row) => <TitleCell title={row.name} description={row.role} /> },
  { id: "hours", header: "Hours", numeric: true, priority: 3, sortValue: STATEMENT_SORT.hours, cell: (row) => num(row.hours) },
  { id: "change", header: "Change", numeric: true, priority: 2, sortValue: STATEMENT_SORT.change, cell: (row) => (changeOf(row) === 0 ? "—" : pctMoved(changeOf(row))) },
  { id: "net", header: "Net pay", numeric: true, priority: 1, sortValue: STATEMENT_SORT.net, cell: (row) => money(netOf(row), true) },
];

/**
 * The shelf's payroll screen: December's run as a list, the changed pay in
 * its own view; a row opens the person's payslip on its own page, and the run
 * goes to the payroll agency once confirmed.
 *
 * @job Check December's pay and send the run.
 * @see The statements whose pay changed.
 * @act Send the run to the payroll agency.
 */
export default function PayrollScreen() {
  const statements = useApiQuery<Statement[]>("/api/gallery/statements");
  const runs = useApiQuery<{ month: string; sent: string }[]>("/api/gallery/runs");
  const address = useTableAddress({ defaultView: "all" });
  const [sending, setSending] = useState(false);
  const sent = runs.data?.find((run) => run.month === "2026-12")?.sent;
  useListReturn();

  const send = async () => {
    await apiSend("/api/gallery/runs", "POST", { month: "2026-12", sent: today() });
    runs.refresh();
    toast.success("December run sent");
  };

  return (
    <PageFill width="column">
      <PageState query={statements} skeleton="page" empty={{ title: "No statements in this run" }} isEmpty={(rows) => rows.length === 0}>
        {(rows) => {
          const total = rows.reduce((sum, row) => sum + netOf(row), 0);
          return (
            <>
              <ScreenHeader
                description={sent ? `Sent ${dayMonth(sent)}` : `${money(total, true)} net`}
                actions={
                  sent || !runs.data ? null : (
                    <HeaderActions acts={[{ id: "send", label: "Send the run", primary: true, onSelect: () => setSending(true) }]} />
                  )
                }
              />
              <ConfirmDialog
                open={sending}
                onClose={() => setSending(false)}
                act="Send"
                title={`Send ${num(rows.length)} statements to the payroll agency?`}
                description={`${money(total, true)} net, paid on ${dayMonth("2026-12-30")}.`}
                onConfirm={send}
              />
              <TablePanel
                {...address}
                rows={rows}
                columns={COLUMNS}
                getRowId={(row) => row.id}
                rowHref={statementPath}
                search={STATEMENT_SEARCH}
                views={STATEMENT_VIEWS}
                itemLabel="statements"
                itemOne="statement"
              />
            </>
          );
        }}
      </PageState>
    </PageFill>
  );
}
