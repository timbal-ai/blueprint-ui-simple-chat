import { useLocation } from "react-router-dom";

import { money } from "@/house/format";
import { PageState } from "@/house/layout/page-state";
import { TitleCell } from "@/house/list/cells";
import type { TableColumn } from "@/house/list/table-fit";
import { TablePanel } from "@/house/list/table-panel";
import { useTableAddress } from "@/house/list/use-table-address";
import { StatusBadge } from "@/house/state/status-badge";
import { useApiQuery } from "@/lib/api/use-api-query";
import { useListReturn } from "@/lib/list-return";
import { PageFill } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";

import { RECORD_STATES } from "../sample-states";
import type { Machine, Person } from "./record-data";
import { fleet, fromList, people } from "./record-list";

const MACHINE_COLUMNS: TableColumn<Machine>[] = [
  { id: "name", header: "Machine", priority: 1, sortValue: fleet.order.name, cell: (m) => <TitleCell title={m.name} description={m.kind} /> },
  { id: "state", header: "State", priority: 1, cell: (m) => <StatusBadge tone={RECORD_STATES[m.state].tone}>{RECORD_STATES[m.state].label}</StatusBadge> },
  { id: "depot", header: "Depot", priority: 2, sortValue: fleet.order.depot, cell: (m) => m.depot },
  { id: "rate", header: "A day", numeric: true, priority: 3, sortValue: fleet.order.rate, cell: (m) => money(m.dayRate) },
];

/**
 * The fleet the machine examples belong to: the list a record's page goes back to.
 *
 * @job Find a machine and open it.
 * @see The machines, with their state.
 * @act Open one.
 */
export default function FleetScreen() {
  const machines = useApiQuery<Machine[]>(fleet.collection);
  const { search } = useLocation();
  const address = useTableAddress();
  useListReturn();
  return (
    <PageFill width="column">
      <ScreenHeader />
      <PageState query={machines} empty={{ title: "No machines yet" }} isEmpty={(rows) => !rows.length}>
        {(rows) => (
          <TablePanel {...address} rows={rows} columns={MACHINE_COLUMNS} search={fleet} getRowId={(m) => m.id}
            rowHref={(m) => fromList(fleet.path, m.id, search)} itemLabel="machines" itemOne="machine" />
        )}
      </PageState>
    </PageFill>
  );
}

const PERSON_COLUMNS: TableColumn<Person>[] = [
  { id: "name", header: "Person", priority: 1, sortValue: people.order.name, cell: (p) => <TitleCell title={p.name} description={p.role} /> },
  { id: "site", header: "Site", priority: 2, sortValue: people.order.site, cell: (p) => p.site },
  { id: "contract", header: "Contract", priority: 3, cell: (p) => p.contract.type },
];

/**
 * The staff the person example belongs to.
 *
 * @job Find a person and open their record.
 * @see The people, with their role.
 * @act Open one.
 */
export function PeopleScreen() {
  const staff = useApiQuery<Person[]>(people.collection);
  const { search } = useLocation();
  const address = useTableAddress();
  useListReturn();
  return (
    <PageFill width="column">
      <ScreenHeader />
      <PageState query={staff} empty={{ title: "No people yet" }} isEmpty={(rows) => !rows.length}>
        {(rows) => (
          <TablePanel {...address} rows={rows} columns={PERSON_COLUMNS} search={people} getRowId={(p) => p.id}
            rowHref={(p) => fromList(people.path, p.id, search)} itemLabel="people" itemOne="person" />
        )}
      </PageState>
    </PageFill>
  );
}
