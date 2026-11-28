import { useMemo, useState } from "react";

import { BoardScreen } from "@/archetypes/board";
import { Board, type BoardColumn } from "@/blocks/board/board";
import { moveCard } from "@/blocks/board/move-card";
import { BoardCard } from "@/blocks/board/board-card";
import { FilterBar } from "@/blocks/filter-bar/filter-bar";
import { DetailList } from "@/blocks/record-sheet/detail-list";
import { RecordSheet } from "@/blocks/record-sheet/record-sheet";
import { formatCompact, formatUsd } from "@/lib/format";
import { ScreenHeader } from "@/shell/screen-header";
import { Avatar } from "@/ui/avatar";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";
import { Plus } from "@/ui/icons";
import { toast } from "@/ui/toast-store";

interface Deal {
  id: string;
  company: string;
  title: string;
  value: number;
  stage: string;
  owner: string;
  /** Days since anything happened on it. */
  idle: number;
}

const STAGES: BoardColumn[] = [
  { id: "lead", title: "Lead" },
  { id: "qualified", title: "Qualified" },
  { id: "proposal", title: "Proposal", limit: 4 },
  { id: "negotiation", title: "Negotiation" },
  { id: "won", title: "Won" },
];

const ROWS: [string, string, number, string, string, number][] = [
  ["Northwind", "Annual plan, 40 seats", 48_000, "lead", "Ada Lovelace", 1],
  ["Globex", "Pilot for the support team", 9_600, "lead", "Alan Turing", 6],
  ["Initech", "Renewal and 15 more seats", 31_500, "lead", "Ada Lovelace", 2],
  ["Umbrella", "Migration from a competitor", 72_000, "qualified", "Grace Hopper", 3],
  ["Hooli", "Two regions, phased", 126_000, "qualified", "Alan Turing", 12],
  ["Stark Industries", "Enterprise, SSO and audit", 210_000, "proposal", "Grace Hopper", 4],
  ["Wayne Enterprises", "Security review pending", 164_000, "proposal", "Ada Lovelace", 9],
  ["Acme", "Upgrade to the business plan", 22_400, "proposal", "Alan Turing", 1],
  ["Soylent", "Procurement asked for terms", 58_000, "negotiation", "Grace Hopper", 2],
  ["Tyrell", "Legal redlines, second round", 95_000, "negotiation", "Ada Lovelace", 15],
  ["Cyberdyne", "Signed on Monday", 37_000, "won", "Alan Turing", 0],
  ["Wonka", "Signed last week", 18_500, "won", "Grace Hopper", 0],
];

const DEALS: Deal[] = ROWS.map(([company, title, value, stage, owner, idle], index) => ({ id: `deal-${index + 1}`, company, title, value, stage, owner, idle }));
const OWNERS = [...new Set(DEALS.map((deal) => deal.owner))];
/** A deal nobody touched in this many days is going cold. */
const STALE_DAYS = 7;

/**
 * Pipeline: the open deals by stage. Drag a deal to the stage it reached;
 * each column says what it is worth; a deal going cold says so on its card.
 *
 * @job        move deals forward and see which ones are stuck
 * @archetype  board
 * @why        a deal is a thing with a stage and the work is changing that stage, which is what a board is for
 */
export default function PipelinePage() {
  const [deals, setDeals] = useState(DEALS);
  const [owner, setOwner] = useState<string[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);

  const shown = useMemo(() => deals.filter((deal) => owner.length === 0 || owner.includes(deal.owner)), [deals, owner]);
  const open = deals.find((deal) => deal.id === openId) ?? null;
  const openValue = deals.filter((deal) => deal.stage !== "won").reduce((sum, deal) => sum + deal.value, 0);
  const stale = deals.filter((deal) => deal.stage !== "won" && deal.idle >= STALE_DAYS).length;

  return (
    <>
      <ScreenHeader
        description={`Demo data · ${formatUsd(openValue)} open · ${stale} going cold`}
        actions={
          <Button variant="primary" onClick={() => toast({ title: "New deal" })}>
            <Plus />
            <span className="max-sm:hidden">Add deal</span>
          </Button>
        }
      />
      <BoardScreen
        toolbar={
          <FilterBar
            filters={[{ id: "owner", label: "Owner", multiple: true, value: owner, onChange: setOwner, options: OWNERS.map((name) => ({ value: name, label: name })) }]}
            onClear={() => setOwner([])}
          />
        }
      >
        <Board
          label="Deals"
          columns={STAGES}
          cards={shown}
          getCardId={(deal) => deal.id}
          getColumnId={(deal) => deal.stage}
          getCardLabel={(deal) => `${deal.company}, ${formatUsd(deal.value)}`}
          columnAside={(_column, cards) => `$${formatCompact(cards.reduce((sum, deal) => sum + deal.value, 0))}`}
          renderCard={(deal) => (
            <BoardCard
              title={deal.company}
              meta={deal.title}
              footer={
                <>
                  <span className="text-sm text-ink tabular-nums">{formatUsd(deal.value)}</span>
                  {deal.stage !== "won" && deal.idle >= STALE_DAYS ? <Badge tone="warning">{deal.idle} days idle</Badge> : null}
                </>
              }
              trailing={<Avatar name={deal.owner} size="xs" />}
            />
          )}
          onMove={(move) =>
            setDeals((previous) => moveCard(previous, move, (deal) => deal.id, (deal) => deal.stage, (deal, stage) => ({ ...deal, stage, idle: 0 })))
          }
          onCardOpen={(deal) => setOpenId(deal.id)}
          onAdd={(stage) => toast({ title: `New deal in ${STAGES.find((column) => column.id === stage)?.title}` })}
          empty={{ title: "No deals yet", description: "Add the first one to start the pipeline." }}
        />
      </BoardScreen>
      <RecordSheet
        open={open !== null}
        onOpenChange={(next) => !next && setOpenId(null)}
        title={open?.company ?? ""}
        subtitle={open?.title}
        status={open ? <Badge tone={open.stage === "won" ? "success" : "info"}>{STAGES.find((column) => column.id === open.stage)?.title}</Badge> : undefined}
        size="md"
      >
        {open ? (
          <DetailList
            items={[
              { label: "Value", value: formatUsd(open.value) },
              { label: "Owner", value: open.owner },
              { label: "Last activity", value: open.idle === 0 ? "Today" : `${open.idle} days ago` },
            ]}
          />
        ) : null}
      </RecordSheet>
    </>
  );
}
