import { useState } from "react";

import { ago, num } from "@/house/format";
import { FilterSelect } from "@/house/layout/filter-select";
import { Panel, PanelEmpty } from "@/house/layout/panel";
import { Toolbar } from "@/house/layout/toolbar";

const TEAMS = ["Billing", "Shipping", "Accounts", "Returns"];
const ALL = "all";
const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString();

const TICKETS = [
  { id: "T-881", title: "Order 2041 has not arrived", team: "Shipping", opened: minutesAgo(12) },
  { id: "T-879", title: "Wrong VAT number on an invoice", team: "Billing", opened: minutesAgo(47) },
  { id: "T-877", title: "Charged twice for one order", team: "Billing", opened: minutesAgo(95) },
  { id: "T-874", title: "Change a delivery address", team: "Shipping", opened: minutesAgo(180) },
  { id: "T-870", title: "Cannot sign in after the password reset", team: "Accounts", opened: minutesAgo(310) },
];

const countOf = (team: string) => TICKETS.filter((ticket) => ticket.team === team).length;

/**
 * A team filter over a short list of tickets: "All teams" first, each team
 * with its count in the menu. Returns has none open, so choosing it empties
 * the list and the card says so in one line.
 */
export default function FilterSelectSample() {
  const [team, setTeam] = useState(ALL);
  const shown = team === ALL ? TICKETS : TICKETS.filter((ticket) => ticket.team === team);

  return (
    <Panel
      title="Open tickets"
      aside={<span className="tabular-nums">{num(shown.length)}</span>}
      toolbar={
        <Toolbar>
          <FilterSelect
            label="Team"
            all={{ value: ALL, label: "All teams" }}
            options={TEAMS.map((name) => ({ value: name, label: name, description: `${num(countOf(name))} open` }))}
            value={team}
            onValueChange={setTeam}
          />
        </Toolbar>
      }
      className="mx-auto w-full max-w-xl"
    >
      {shown.length === 0 ? (
        <PanelEmpty>No open tickets for {team}.</PanelEmpty>
      ) : (
        <ul className="flex flex-col pb-2">
          {shown.map((ticket) => (
            <li key={ticket.id} className="flex min-w-0 items-center justify-between gap-3 px-4 py-2">
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-sm text-ink">{ticket.title}</span>
                <span className="text-xs text-ink-tertiary">
                  {ticket.id} · {ticket.team}
                </span>
              </span>
              <span className="shrink-0 text-xs text-ink-tertiary">{ago(ticket.opened)}</span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
