import { useState } from "react";

import { QueueScreen } from "@/archetypes/queue";
import { ActionList, type ActionListGroup } from "@/blocks/action-list/action-list";
import { formatUsd } from "@/lib/format";
import { ScreenHeader } from "@/shell/screen-header";
import { Avatar } from "@/ui/avatar";
import { Badge } from "@/ui/badge";
import { DropdownMenuItem } from "@/ui/dropdown-menu";
import { toast } from "@/ui/toast-store";

type Kind = "expense" | "leave" | "invoice";

interface Request {
  id: string;
  kind: Kind;
  who: string;
  what: string;
  amount?: number;
  /** Days it has been waiting. */
  waiting: number;
}

const GROUPS: { kind: Kind; title: string; verb: string }[] = [
  { kind: "invoice", title: "Invoices to pay", verb: "Approve payment" },
  { kind: "expense", title: "Expenses", verb: "Approve" },
  { kind: "leave", title: "Time off", verb: "Approve" },
];

const ROWS: [Kind, string, string, number | undefined, number][] = [
  ["invoice", "Northwind Hosting", "November infrastructure", 4_280, 6],
  ["invoice", "Lumen Studio", "Brand refresh, second milestone", 12_500, 2],
  ["invoice", "Ribera Legal", "Contract review", 1_950, 1],
  ["expense", "Ada Lovelace", "Flights to the Berlin conference", 642.4, 4],
  ["expense", "Alan Turing", "Team dinner after the launch", 318.9, 3],
  ["expense", "Hedy Lamarr", "Design tool, annual licence", 180, 1],
  ["expense", "Radia Perlman", "Replacement keyboard", 89.99, 1],
  ["expense", "Tim Berners-Lee", "Coworking day pass", 35, 0],
  ["expense", "Barbara Liskov", "Accounting course", 420, 0],
  ["leave", "Katherine Johnson", "Dec 22 – Jan 2, 8 working days", undefined, 5],
  ["leave", "Dorothy Vaughan", "Dec 5, 1 day", undefined, 0],
];

const REQUESTS: Request[] = ROWS.map(([kind, who, what, amount, waiting], index) => ({ id: `request-${index + 1}`, kind, who, what, amount, waiting }));
const waited = (days: number) => (days === 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`);
/** Waiting this long is late: the row says so. */
const LATE_DAYS = 4;

/**
 * Approvals: everything waiting for a decision, most overdue first. Each row
 * is the request and its verb; deciding takes it off the list, with an undo.
 *
 * @job        work through what is waiting for my approval
 * @archetype  queue
 * @why        the day starts with "what needs me": the rows a dashboard would only have counted, each with its verb
 */
export default function ApprovalsPage() {
  const [requests, setRequests] = useState(REQUESTS);

  const decide = (request: Request, decision: "Approved" | "Declined") => {
    setRequests((previous) => previous.filter((item) => item.id !== request.id));
    toast({
      title: `${decision}: ${request.what}`,
      tone: decision === "Approved" ? "success" : "neutral",
      action: { label: "Undo", onClick: () => setRequests((previous) => REQUESTS.filter((item) => item.id === request.id || previous.includes(item))) },
    });
  };

  const groups: ActionListGroup[] = GROUPS.map((group) => ({
    id: group.kind,
    title: group.title,
    items: requests
      .filter((request) => request.kind === group.kind)
      .sort((a, b) => b.waiting - a.waiting)
      .map((request) => ({
        id: request.id,
        title: request.what,
        meta: `${request.who} · ${waited(request.waiting)}`,
        leading: <Avatar name={request.who} size="xs" />,
        trailing: (
          <>
            {request.waiting >= LATE_DAYS ? <Badge tone="warning">Waiting {request.waiting} days</Badge> : null}
            {request.amount !== undefined ? <span className="text-sm text-ink tabular-nums">{formatUsd(request.amount)}</span> : null}
          </>
        ),
        action: { label: group.verb, onAction: () => decide(request, "Approved") },
        menu: (
          <>
            <DropdownMenuItem onSelect={() => toast({ title: `Asked ${request.who} for details` })}>Ask for details</DropdownMenuItem>
            <DropdownMenuItem variant="danger" onSelect={() => decide(request, "Declined")}>
              Decline
            </DropdownMenuItem>
          </>
        ),
      })),
  }));

  const late = requests.filter((request) => request.waiting >= LATE_DAYS).length;
  return (
    <>
      <ScreenHeader description={`Demo data · ${requests.length} waiting${late ? ` · ${late} for more than ${LATE_DAYS - 1} days` : ""}`} />
      <QueueScreen>
        <ActionList groups={groups} empty={{ title: "Nothing needs you right now", description: "New requests show up here as they arrive." }} />
      </QueueScreen>
    </>
  );
}
