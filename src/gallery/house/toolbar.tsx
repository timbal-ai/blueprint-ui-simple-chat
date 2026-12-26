import { useState } from "react";

import { sampleStateProgress, sampleStateTone, type SampleState } from "../sample-states";
import { Plus, ProgressAlert, ProgressComplete, ProgressNone, ProgressPartial } from "@/house/icons";
import { FilterSelect } from "@/house/layout/filter-select";
import { Toolbar } from "@/house/layout/toolbar";
import { progressOf } from "@/house/state/define";
import { Button } from "@/stacks/ui/button";
import { KanbanBoard, type KanbanCard, type KanbanColumn } from "@/house/list/kanban-board";
import { toast } from "@/house/controls/toast";

const MARK = { none: ProgressNone, partial: ProgressPartial, complete: ProgressComplete, alert: ProgressAlert };

/** A column that is a state wears the mark its badge wears, in its tone; the title is its word. */
function StateMarkOf({ state }: { state: SampleState }) {
  const tone = sampleStateTone(state);
  const Mark = MARK[progressOf({ tone, progress: sampleStateProgress(state) })];
  return (
    <span data-tone={tone} className="flex shrink-0">
      <Mark aria-hidden className="size-3.5 text-tone-mark" />
    </span>
  );
}

const column = (id: string, title: string, state: SampleState): KanbanColumn => ({ id, title, icon: <StateMarkOf state={state} /> });

const COLUMNS: KanbanColumn[] = [column("draft", "Draft", "draft"), column("waiting", "Waiting for approval", "waiting"), column("ordered", "Ordered", "open"), column("received", "Received", "done")];

const TEAMS = ["Studio", "Support", "Finance"];
const ALL = "all";

// The team is the card's one label, so the filter and the card say the same word.
const CARDS: KanbanCard[] = [
  { id: "pr-213", column: "draft", code: "PR-213", title: "Studio lights for the product shoot", labels: [{ label: "Studio" }], assignee: { name: "Mara Ellison" } },
  { id: "pr-212", column: "waiting", code: "PR-212", title: "Headsets for the support desk", labels: [{ label: "Support" }], assignee: { name: "Jun Park" }, due: "2026-12-23" },
  { id: "pr-209", column: "waiting", code: "PR-209", title: "Colour proofing paper, 20 packs", labels: [{ label: "Studio" }], assignee: { name: "Ines Varga" } },
  { id: "pr-207", column: "ordered", code: "PR-207", title: "Second monitor for the edit suite", labels: [{ label: "Studio" }], assignee: { name: "Ines Varga" }, due: "2026-12-29" },
  { id: "pr-206", column: "ordered", code: "PR-206", title: "Courier account top-up", labels: [{ label: "Support" }], assignee: { name: "Tomas Reyes" } },
  { id: "pr-204", column: "received", code: "PR-204", title: "Accounting software, yearly seat", labels: [{ label: "Finance" }], assignee: { name: "Tomas Reyes" } },
];

const teamOf = (card: KanbanCard) => card.labels?.[0]?.label;

/**
 * The row over a board: a team filter at its start (with the choice that
 * narrows nothing first) and at its end the act on the whole view, which
 * adds a draft and says so. The board under it is the base's `KanbanBoard`;
 * drag a card and the move is kept, whatever the filter shows.
 */
export default function ToolbarSample() {
  const [cards, setCards] = useState(CARDS);
  const [team, setTeam] = useState(ALL);
  const [next, setNext] = useState(214);
  const shown = team === ALL ? cards : cards.filter((card) => teamOf(card) === team);

  function keep(changed: KanbanCard[]) {
    const ids = new Set(shown.map((card) => card.id));
    setCards([...cards.filter((card) => !ids.has(card.id)), ...changed]);
  }

  function add() {
    const label = team === ALL ? "Studio" : team;
    setCards([{ id: `pr-${next}`, column: "draft", code: `PR-${next}`, title: "New purchase request", labels: [{ label }], assignee: { name: "Mara Ellison" } }, ...cards]);
    setNext(next + 1);
    toast(`PR-${next} added to Draft`, { description: `${label} · Mara Ellison` });
  }

  return (
    <div className="flex flex-col gap-4">
      <Toolbar
        end={
          <Button variant="secondary" size="xs" leadingIcon={<Plus />} onClick={add}>
            New request
          </Button>
        }
      >
        <FilterSelect
          label="Team"
          all={{ value: ALL, label: "All teams" }}
          options={TEAMS.map((name) => ({ value: name, label: name }))}
          value={team}
          onValueChange={setTeam}
        />
      </Toolbar>
      <KanbanBoard aria-label="Purchase requests" columns={COLUMNS} cards={shown} onCardsChange={keep} canAdd={false} columnWidth={176} fill />
    </div>
  );
}
