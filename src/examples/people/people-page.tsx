import { useMemo, useState } from "react";

import { ListDetailScreen } from "@/archetypes/list-detail";
import { ActivityFeed } from "@/blocks/activity-feed/activity-feed";
import { DataTable, type DataTableColumn } from "@/blocks/data-table/data-table";
import { FilterBar } from "@/blocks/filter-bar/filter-bar";
import { DetailList } from "@/blocks/record-sheet/detail-list";
import { RecordSheet } from "@/blocks/record-sheet/record-sheet";
import { formatDate } from "@/lib/dates";
import { ScreenHeader } from "@/shell/screen-header";
import { Avatar } from "@/ui/avatar";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { DropdownMenuItem } from "@/ui/dropdown-menu";
import { Plus } from "@/ui/icons";
import { toast } from "@/ui/toast-store";
import type { Tone } from "@/ui/tone";

type Status = "active" | "onboarding" | "leave";

interface Person {
  id: string;
  name: string;
  role: string;
  team: string;
  location: string;
  status: Status;
  started: Date;
  manager: string;
}

const STATUS: Record<Status, { label: string; tone: Tone }> = {
  active: { label: "Active", tone: "success" },
  onboarding: { label: "Onboarding", tone: "info" },
  leave: { label: "On leave", tone: "warning" },
};

const ROWS: [string, string, string, string, Status, [number, number, number], string][] = [
  ["Ada Lovelace", "Staff engineer", "Engineering", "London", "active", [2021, 2, 1], "Grace Hopper"],
  ["Alan Turing", "Engineering manager", "Engineering", "London", "active", [2019, 8, 16], "Grace Hopper"],
  ["Grace Hopper", "VP Engineering", "Engineering", "New York", "active", [2018, 0, 8], "—"],
  ["Katherine Johnson", "Data analyst", "Finance", "New York", "leave", [2022, 4, 23], "Mary Jackson"],
  ["Mary Jackson", "Finance lead", "Finance", "New York", "active", [2020, 10, 2], "—"],
  ["Hedy Lamarr", "Product designer", "Design", "Madrid", "active", [2023, 1, 13], "Susan Kare"],
  ["Susan Kare", "Head of design", "Design", "Madrid", "active", [2019, 5, 3], "—"],
  ["Tim Berners-Lee", "Frontend engineer", "Engineering", "Madrid", "onboarding", [2026, 10, 16], "Alan Turing"],
  ["Radia Perlman", "Network engineer", "Engineering", "London", "active", [2021, 9, 4], "Alan Turing"],
  ["Margaret Hamilton", "Support lead", "Support", "Madrid", "active", [2020, 2, 30], "—"],
  ["Dorothy Vaughan", "Support agent", "Support", "Madrid", "onboarding", [2026, 10, 2], "Margaret Hamilton"],
  ["Barbara Liskov", "Accountant", "Finance", "London", "active", [2022, 7, 15], "Mary Jackson"],
];

const PEOPLE: Person[] = ROWS.map(([name, role, team, location, status, [year, month, day], manager], index) => ({
  id: `person-${index + 1}`,
  name,
  role,
  team,
  location,
  status,
  started: new Date(year, month, day),
  manager,
}));

const TEAMS = [...new Set(PEOPLE.map((person) => person.team))].sort();

const COLUMNS: DataTableColumn<Person>[] = [
  {
    id: "name",
    header: "Name",
    className: "w-1/4",
    sortValue: (person) => person.name,
    cell: (person) => (
      <span className="flex min-w-0 items-center gap-2.5">
        <Avatar name={person.name} size="xs" />
        <span className="truncate">{person.name}</span>
      </span>
    ),
  },
  { id: "role", header: "Role", hideBelow: "sm", cell: (person) => person.role, sortValue: (person) => person.role },
  { id: "team", header: "Team", cell: (person) => person.team, sortValue: (person) => person.team },
  { id: "location", header: "Location", hideBelow: "md", cell: (person) => person.location, sortValue: (person) => person.location },
  { id: "status", header: "Status", cell: (person) => <Badge tone={STATUS[person.status].tone}>{STATUS[person.status].label}</Badge> },
  { id: "started", header: "Started", hideBelow: "lg", numeric: true, cell: (person) => formatDate(person.started), sortValue: (person) => person.started.getTime() },
];

/**
 * People: the company directory. Search and filter the table, open a person
 * in the sheet beside it, move to the next one without closing.
 *
 * @job        find a person and see who they are and what changed
 * @archetype  list-detail
 * @why        people are looked up by name or team and read one at a time, so a table with a record beside it fits
 */
export default function PeoplePage() {
  const [query, setQuery] = useState("");
  const [team, setTeam] = useState<string[]>([]);
  const [status, setStatus] = useState<string[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);

  const people = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return PEOPLE.filter(
      (person) =>
        (team.length === 0 || team.includes(person.team)) &&
        (status.length === 0 || status.includes(person.status)) &&
        (!needle || `${person.name} ${person.role}`.toLowerCase().includes(needle)),
    );
  }, [query, team, status]);

  const index = people.findIndex((person) => person.id === openId);
  const open = index >= 0 ? people[index] : null;
  const clear = () => {
    setQuery("");
    setTeam([]);
    setStatus([]);
  };

  return (
    <>
      <ScreenHeader
        description={`Demo data · ${PEOPLE.length} people · ${PEOPLE.filter((person) => person.status === "onboarding").length} onboarding`}
        actions={
          <Button variant="primary" onClick={() => toast({ title: "New person" })}>
            <Plus />
            <span className="max-sm:hidden">Add person</span>
          </Button>
        }
      />
      <ListDetailScreen
        list={
          <DataTable
            label="People"
            columns={COLUMNS}
            rows={people}
            getRowId={(person) => person.id}
            onRowOpen={(person) => setOpenId(person.id)}
            activeId={openId ?? undefined}
            defaultSort={{ columnId: "name", direction: "asc" }}
            pageSize={10}
            rowActions={(person) => (
              <>
                <DropdownMenuItem onSelect={() => setOpenId(person.id)}>Open</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => toast({ title: `Message to ${person.name}` })}>Send a message</DropdownMenuItem>
              </>
            )}
            empty={{ title: "Nobody matches", description: "Try another name or fewer filters.", action: <Button size="sm" onClick={clear}>Clear filters</Button> }}
            toolbar={
              <FilterBar
                search={{ value: query, onChange: setQuery, placeholder: "Search people" }}
                filters={[
                  { id: "team", label: "Team", multiple: true, value: team, onChange: setTeam, options: TEAMS.map((name) => ({ value: name, label: name })) },
                  { id: "status", label: "Status", value: status, onChange: setStatus, options: (Object.keys(STATUS) as Status[]).map((key) => ({ value: key, label: STATUS[key].label })) },
                ]}
                onClear={clear}
                summary={`${people.length} of ${PEOPLE.length}`}
              />
            }
          />
        }
      />
      <RecordSheet
        open={open !== null}
        onOpenChange={(next) => !next && setOpenId(null)}
        title={open?.name ?? ""}
        subtitle={open ? `${open.role} · ${open.team}` : undefined}
        status={open ? <Badge tone={STATUS[open.status].tone}>{STATUS[open.status].label}</Badge> : undefined}
        onPrevious={index > 0 ? () => setOpenId(people[index - 1].id) : undefined}
        onNext={index >= 0 && index < people.length - 1 ? () => setOpenId(people[index + 1].id) : undefined}
        footer={<Button onClick={() => open && toast({ title: `Message to ${open.name}` })}>Send a message</Button>}
        tabs={
          open
            ? [
                {
                  id: "details",
                  label: "Details",
                  content: (
                    <DetailList
                      items={[
                        { label: "Email", value: emailOf(open), copyText: emailOf(open) },
                        { label: "Team", value: open.team },
                        { label: "Location", value: open.location },
                        { label: "Manager", value: open.manager },
                        { label: "Started", value: formatDate(open.started) },
                      ]}
                    />
                  ),
                },
                { id: "activity", label: "Activity", content: <ActivityFeed items={historyOf(open)} empty={{ title: "No activity yet" }} /> },
              ]
            : undefined
        }
      />
    </>
  );
}

const emailOf = (person: Person) => `${person.name.toLowerCase().replace(/[^a-z]+/g, ".")}@example.com`;

function historyOf(person: Person) {
  const day = 86_400_000;
  const now = Date.now();
  return [
    ...(person.status === "leave" ? [{ id: "leave", at: new Date(now - 2 * day), actor: person.manager, summary: "Approved leave until January 12", tone: "warning" as const }] : []),
    ...(person.status === "onboarding" ? [{ id: "laptop", at: new Date(now - day), actor: "IT", summary: "Laptop delivered", tone: "success" as const }] : []),
    { id: "review", at: new Date(now - 20 * day), actor: person.manager === "—" ? "People team" : person.manager, summary: "Completed the quarterly review" },
    { id: "joined", at: person.started, summary: `Joined ${person.team} as ${person.role}` },
  ];
}
