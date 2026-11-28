import { useState } from "react";

import { Board, type BoardColumn, type BoardMove } from "@/blocks/board/board";
import { BoardCard } from "@/blocks/board/board-card";
import type { Demo } from "@/gallery/demo";
import { Avatar } from "@/ui/avatar";
import { Badge } from "@/ui/badge";
import { toast } from "@/ui/toast-store";
import type { Tone } from "@/ui/tone";

interface Card {
  id: string;
  title: string;
  reference: string;
  column: string;
  owner: string;
  label: string;
  tone: Tone;
  due: string;
}

const COLUMNS: BoardColumn[] = [
  { id: "todo", title: "To do" },
  { id: "doing", title: "In progress", limit: 3 },
  { id: "review", title: "In review" },
  { id: "done", title: "Done" },
];

const OWNERS = ["Ada Lovelace", "Grace Hopper", "Alan Turing", "Katherine Johnson"];
const LABELS: [string, Tone][] = [
  ["Feature", "info"],
  ["Bug", "danger"],
  ["Chore", "neutral"],
];
const TITLES = [
  "Export the list as a spreadsheet",
  "Totals are wrong after a refund",
  "Rename the workspace from settings",
  "Invite teammates by email",
  "Search misses accented names",
  "Upgrade the date library",
  "Remember the last filter used",
  "Attachments fail above 20 MB",
  "Keyboard shortcuts for the list",
  "Show who changed a record",
  "Sign-in link expires too early",
  "Archive instead of delete",
];
const PLACES = ["todo", "todo", "todo", "todo", "doing", "doing", "doing", "review", "review", "done", "done", "done"];

const CARDS: Card[] = TITLES.map((title, index) => ({
  id: `card-${index + 1}`,
  title,
  reference: `TSK-${120 + index}`,
  column: PLACES[index],
  owner: OWNERS[index % OWNERS.length],
  label: LABELS[index % LABELS.length][0],
  tone: LABELS[index % LABELS.length][1],
  due: `Dec ${3 + index}`,
}));

/** What a page does with `onMove`: take the card out, put it at its new place among its new column's cards. */
function applyMove(cards: Card[], move: BoardMove) {
  const moving = cards.find((card) => card.id === move.cardId);
  if (!moving) return cards;
  const rest = cards.filter((card) => card.id !== move.cardId);
  const column = rest.filter((card) => card.column === move.toColumnId);
  const before = column[move.toIndex];
  const at = before ? rest.indexOf(before) : rest.length;
  return [...rest.slice(0, at), { ...moving, column: move.toColumnId }, ...rest.slice(at)];
}

function Live({ initial }: { initial: Card[] }) {
  const [cards, setCards] = useState(initial);
  return (
    <Board
      label="Tasks"
      columns={COLUMNS}
      cards={cards}
      getCardId={(card) => card.id}
      getColumnId={(card) => card.column}
      getCardLabel={(card) => card.title}
      renderCard={(card) => (
        <BoardCard
          title={card.title}
          meta={`${card.reference} · due ${card.due}`}
          footer={<Badge tone={card.tone}>{card.label}</Badge>}
          trailing={<Avatar name={card.owner} size="xs" />}
        />
      )}
      onMove={(move) => setCards((previous) => applyMove(previous, move))}
      onCardOpen={(card) => toast({ title: `Opened ${card.reference}` })}
      onAdd={(columnId) => toast({ title: `New card in ${columnId}` })}
    />
  );
}

const demo: Demo = {
  title: "Board",
  summary: "Move work through stages: drag a card between columns, with the pointer or the keyboard.",
  states: [
    { id: "content", label: "Four stages", height: 560, render: () => <Live initial={CARDS} /> },
    {
      id: "limit",
      label: "A stage over its limit",
      height: 560,
      render: () => <Live initial={CARDS.map((card, index) => (index < 2 ? { ...card, column: "doing" } : card))} />,
    },
    {
      id: "loading",
      label: "Loading",
      height: 420,
      render: () => <Board label="Tasks" loading columns={COLUMNS} cards={[] as Card[]} getCardId={(card) => card.id} getColumnId={(card) => card.column} getCardLabel={(card) => card.title} renderCard={() => null} />,
    },
    {
      id: "empty",
      label: "Empty",
      height: 280,
      render: () => (
        <Board
          label="Tasks"
          columns={COLUMNS}
          cards={[] as Card[]}
          getCardId={(card) => card.id}
          getColumnId={(card) => card.column}
          getCardLabel={(card) => card.title}
          renderCard={() => null}
          empty={{ title: "No tasks yet", description: "Tasks show up here as they are created." }}
        />
      ),
    },
    {
      id: "error",
      label: "Error",
      height: 280,
      render: () => (
        <Board
          label="Tasks"
          columns={COLUMNS}
          cards={[] as Card[]}
          getCardId={(card) => card.id}
          getColumnId={(card) => card.column}
          getCardLabel={(card) => card.title}
          renderCard={() => null}
          error={{ message: "The board could not be loaded.", onRetry: () => undefined }}
        />
      ),
    },
  ],
};

export default demo;
