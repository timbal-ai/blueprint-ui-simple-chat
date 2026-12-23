import { useState } from "react";

import type { SampleState } from "../sample-states";
import { ago, dateTime, num } from "@/house/format";
import type { TableColumn } from "@/house/list/table-columns";
import { TablePanel } from "@/house/list/table-panel";
import { ListDetail } from "@/house/record/list-detail";
import { SheetFacts, SheetFigures, SheetSection } from "@/house/record/record-detail";
import { StatusBadge } from "@/house/state/status-badge";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { toast } from "@/house/controls/toast";

interface Ticket {
  id: string;
  subject: string;
  customer: string;
  requester: string;
  channel: "Email" | "Chat" | "Phone";
  state: SampleState;
  /** When the last message came in. */
  at: string;
  replies: number;
  message: string;
}

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

const TICKETS: Ticket[] = [
  { id: "T-4812", subject: "Invoice PDF will not open", customer: "Fernbrook", requester: "Ines Varga", channel: "Email", state: "late", at: minutesAgo(310), replies: 1, message: "The PDF for INV-2131 says it is damaged in every reader we try. Could you send it again?" },
  { id: "T-4811", subject: "Change the billing address", customer: "Quillon", requester: "Jun Park", channel: "Chat", state: "waiting", at: minutesAgo(42), replies: 0, message: "We moved to the second floor. The new address is on our letterhead, attached." },
  { id: "T-4810", subject: "Extra round of revisions", customer: "Tarn & Vale", requester: "Tomas Reyes", channel: "Email", state: "waiting", at: minutesAgo(95), replies: 2, message: "The client wants one more pass on the cover. Is that inside the quote or a new line?" },
  { id: "T-4809", subject: "Access to the shared drive", customer: "Osk Works", requester: "Mara Ellison", channel: "Phone", state: "open", at: minutesAgo(180), replies: 3, message: "Two new people need read access to the brand folder before Monday." },
  { id: "T-4808", subject: "Print proofs arrived cut", customer: "Harrow Press", requester: "Ines Varga", channel: "Email", state: "late", at: minutesAgo(1440), replies: 1, message: "The proofs were trimmed 3 mm inside the bleed. We need a new set for Thursday." },
  { id: "T-4807", subject: "Font files for the web team", customer: "Northfield Studio", requester: "Jun Park", channel: "Chat", state: "open", at: minutesAgo(260), replies: 2, message: "Our developers need the WOFF2 files of the display face." },
  { id: "T-4806", subject: "Quote for a motion teaser", customer: "Lumen & Pine", requester: "Tomas Reyes", channel: "Email", state: "done", at: minutesAgo(2900), replies: 4, message: "Thanks, the quote works for us. We will sign this week." },
  { id: "T-4805", subject: "Logo in a single colour", customer: "Fernbrook", requester: "Mara Ellison", channel: "Email", state: "done", at: minutesAgo(4300), replies: 3, message: "Perfect, the one-colour version is exactly what the printer needed." },
];

// The row opens the ticket (`onOpen`): no button of its own in the first cell.
const COLUMNS: TableColumn<Ticket>[] = [
  { id: "subject", header: "Subject", cell: (row) => <span className="block max-w-64 truncate">{row.subject}</span> },
  { id: "customer", header: "Customer", priority: 2, cell: (row) => <span className="whitespace-nowrap">{row.customer}</span> },
  { id: "state", header: "State", priority: 1, cell: (row) => <StatusBadge state={row.state} /> },
  { id: "at", header: "Last message", numeric: true, priority: 2, cell: (row) => <span className="whitespace-nowrap">{ago(row.at)}</span> },
];

/**
 * A support inbox: wide, the chosen ticket stands docked in the last third,
 * as tall as the list, and an empty dock says what to do; narrow (the 768
 * and 375 frames), the same ticket opens as a sheet over the list. Resolving
 * changes the row and offers Undo.
 */
export default function ListDetailSample() {
  const [tickets, setTickets] = useState(TICKETS);
  const [openId, setOpenId] = useState<string | null>(null);

  const index = tickets.findIndex((ticket) => ticket.id === openId);
  const ticket = index >= 0 ? tickets[index] : null;

  const setState = (id: string, state: SampleState) => setTickets((current) => current.map((item) => (item.id === id ? { ...item, state } : item)));
  const resolve = (resolved: Ticket) => {
    setState(resolved.id, "done");
    toast(`${resolved.id} resolved`, { action: { label: "Undo", onClick: () => setState(resolved.id, resolved.state) } });
  };

  const list = (
    <TablePanel
      itemLabel="tickets"
      itemOne="ticket"
      rows={tickets}
      columns={COLUMNS}
      getRowId={(row) => row.id}
      onOpen={(row) => setOpenId(row.id)}
      openId={openId}
      waiting={(row) => row.state === "waiting" || row.state === "late"}
    />
  );

  return (
    <ListDetail
      list={list}
      onClose={() => setOpenId(null)}
      empty={{ title: "Ticket", text: "Open a ticket to read it here." }}
      record={
        ticket
          ? {
              title: ticket.id,
              badges: <StatusBadge state={ticket.state} />,
              subtitle: ticket.subject,
              position: { index, count: tickets.length },
              onStep: (direction) => setOpenId(tickets[index + direction]?.id ?? ticket.id),
              footer:
                ticket.state === "done" ? null : (
                  <Button variant="primary" size="sm" onClick={() => resolve(ticket)}>
                    Mark as resolved
                  </Button>
                ),
              children: (
                <>
                  <SheetFigures
                    items={[
                      { label: "Last message", value: ago(ticket.at), tone: ticket.state === "late" ? "danger" : undefined },
                      { label: "Replies", value: num(ticket.replies) },
                    ]}
                  />
                  <SheetSection title="Message" aside={dateTime(ticket.at)}>
                    <p className="text-sm text-ink-secondary">{ticket.message}</p>
                  </SheetSection>
                  <SheetSection title="Details">
                    <SheetFacts
                      items={[
                        { label: "Customer", value: ticket.customer },
                        {
                          label: "From",
                          value: (
                            <span className="flex items-center gap-2">
                              <Avatar name={ticket.requester} size="xs" />
                              {ticket.requester}
                            </span>
                          ),
                        },
                        { label: "Channel", value: ticket.channel },
                      ]}
                    />
                  </SheetSection>
                </>
              ),
            }
          : null
      }
    />
  );
}
