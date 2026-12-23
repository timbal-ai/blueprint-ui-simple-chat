import { SAMPLE_STATES, sampleStateLabel, sampleStateTone, type SampleState } from "../sample-states";
import { Meter, Sparkline, SplitBar, ToneMark, type SplitPart } from "@/house/figures/marks";
import { money, num, pct } from "@/house/format";
import { Cell, Row } from "@/house/layout/grid";
import { Panel } from "@/house/layout/panel";
import type { TableColumn } from "@/house/list/table-fit";
import { TablePanel } from "@/house/list/table-panel";

interface Team {
  id: string;
  name: string;
  /** Purchase requests this quarter, by state. */
  requests: Record<SampleState, number>;
  budget: number;
  spent: number;
  /** Spent each of the last eight weeks. */
  weekly: number[];
}

const TEAMS: Team[] = [
  { id: "studio", name: "Studio", requests: { draft: 2, open: 5, waiting: 3, late: 1, done: 14 }, budget: 18_000, spent: 11_460, weekly: [1200, 1480, 1310, 1650, 1420, 1590, 1380, 1430] },
  { id: "support", name: "Support", requests: { draft: 0, open: 4, waiting: 6, late: 3, done: 9 }, budget: 6_000, spent: 5_640, weekly: [420, 510, 640, 590, 720, 810, 930, 1020] },
  { id: "finance", name: "Finance", requests: { draft: 1, open: 1, waiting: 0, late: 0, done: 6 }, budget: 4_500, spent: 1_380, weekly: [260, 140, 180, 90, 210, 160, 190, 150] },
];

const LATEST: { id: string; title: string; state: SampleState }[] = [
  { id: "pr-212", title: "Headsets for the support desk", state: "late" },
  { id: "pr-209", title: "Colour proofing paper, 20 packs", state: "waiting" },
  { id: "pr-207", title: "Second monitor for Ines Varga", state: "open" },
  { id: "pr-204", title: "Accounting software, yearly seat", state: "done" },
  { id: "pr-213", title: "Studio lights for the product shoot", state: "draft" },
];

const ORDER = SAMPLE_STATES;
const partsOf = (team: Team): SplitPart[] => ORDER.map((state) => ({ key: state, state, value: team.requests[state] }));
const totalOf = (team: Team) => ORDER.reduce((sum, state) => sum + team.requests[state], 0);
const SAID: SampleState[] = ["done", "waiting", "late"];
const lineOf = (team: Team) =>
  SAID.filter((state) => team.requests[state] > 0)
    .map((state) => `${num(team.requests[state])} ${sampleStateLabel(state).toLowerCase()}`)
    .join(" · ");
const usedOf = (team: Team) => team.spent / team.budget;
const tight = (team: Team) => usedOf(team) > 0.9;

const COLUMNS: TableColumn<Team>[] = [
  { id: "name", header: "Team", cell: (team) => <span className="font-medium text-ink">{team.name}</span> },
  { id: "spent", header: "Spent", numeric: true, cell: (team) => money(team.spent) },
  {
    id: "used",
    header: "Of budget",
    cell: (team) => (
      <span className="flex items-center gap-2">
        <span className="w-9 text-right tabular-nums">{pct(usedOf(team))}</span>
        <Meter value={usedOf(team)} tone={tight(team) ? "warning" : undefined} />
      </span>
    ),
  },
  {
    id: "weekly",
    header: "Last 8 weeks",
    cell: (team) => (
      <span className="block w-20">
        <Sparkline values={team.weekly} tone={tight(team) ? "warning" : undefined} />
      </span>
    ),
  },
];

/**
 * The four marks where each belongs: a SplitBar on a card's line (hover a
 * part for its state), a Meter and a Sparkline in table cells beside their
 * figure, a ToneMark before a list row's words. A team near its budget turns
 * its meter and its trend amber; everything else stays grey.
 */
export default function MarksSample() {
  return (
    <div className="flex flex-col gap-4">
      <Row>
        {TEAMS.map((team) => (
          <Cell key={team.id} span={4}>
            <Panel title={team.name} aside={`${num(totalOf(team))} requests`}>
              <div className="flex flex-col gap-2 px-4 pb-4">
                <SplitBar parts={partsOf(team)} />
                <p className="text-xs text-ink-tertiary tabular-nums">{lineOf(team)}</p>
              </div>
            </Panel>
          </Cell>
        ))}
      </Row>
      <Row>
        {/* A secondary list under the figures: the house table in its titled card. */}
        <Cell span={8}>
          <TablePanel title="Budgets this quarter" itemLabel="teams" itemOne="team" columns={COLUMNS} rows={TEAMS} getRowId={(team) => team.id} />
        </Cell>
        <Cell span={4}>
          <Panel title="Latest requests">
            <ul className="flex flex-col pb-2">
              {LATEST.map((request) => (
                <li key={request.id} className="flex min-w-0 items-center gap-2.5 px-4 py-1.5 text-sm">
                  <ToneMark tone={sampleStateTone(request.state)} />
                  <span className="min-w-0 flex-1 truncate text-ink">{request.title}</span>
                  <span className="shrink-0 text-xs text-ink-tertiary">{sampleStateLabel(request.state)}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </Cell>
      </Row>
    </div>
  );
}
