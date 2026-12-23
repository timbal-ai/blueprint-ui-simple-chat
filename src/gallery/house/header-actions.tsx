import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import type { Person } from "@/gallery/screens/record-data";
import { people } from "@/gallery/screens/record-list";
import { monthName } from "@/house/format";
import { Pencil, Plus, Receipt } from "@/house/icons";
import { PageState } from "@/house/layout/page-state";
import { HeaderActions, type HeaderAct, type HeaderStep } from "@/house/menu/header-actions";
import { useApiQuery } from "@/lib/api/use-api-query";

/** The shelf and the record use the same actions. Each opens its own route. */
export function PersonActions({ person, search, step, act }: { person: Person; search: string; step?: HeaderStep; act?: HeaderAct }) {
  const navigate = useNavigate();
  const { state } = useLocation();
  const open = (path: string) => () => navigate(`${people.path}/${encodeURIComponent(person.id)}${path}${search}`, { state });
  return (
    <HeaderActions
      step={step}
      acts={act ? [act] : []}
      more={[
        {
          acts: [
            { id: "contact", label: "Edit contact", icon: <Pencil />, onSelect: open("/contact/edit") },
            { id: "notes", label: "Edit notes", icon: <Pencil />, onSelect: open("/notes/edit") },
          ],
        },
        {
          label: "Documents",
          acts: [
            { id: "certificate", label: "Add a certificate", icon: <Plus />, onSelect: open("/certificates/new") },
            { id: "document", label: "Add a document", icon: <Plus />, onSelect: open("/documents/new") },
          ],
        },
        {
          label: "Payslips",
          acts: person.payslips.map((slip) => ({
            id: slip.id,
            label: monthName(slip.month),
            icon: <Receipt />,
            onSelect: open(`/payslips/${encodeURIComponent(slip.id)}`),
          })),
        },
      ]}
    />
  );
}

/** Step through staff, search a longer menu, or open the selected person in full. */
export default function HeaderActionsSample() {
  const staff = useApiQuery<Person[]>(people.collection);
  const [index, setIndex] = useState(0);
  const navigate = useNavigate();
  return (
    <PageState query={staff} isEmpty={(rows) => !rows.length} empty={{ title: "No people yet" }}>
      {(rows) => {
        const at = Math.min(index, rows.length - 1);
        const person = rows[at];
        return (
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
            <div aria-live="polite" className="min-w-0 wrap-anywhere">
              <h2 className="text-heading font-semibold text-ink">{person.name}</h2>
              <p className="text-body text-ink-secondary">{person.role} · {person.site}</p>
            </div>
            <PersonActions
              person={person}
              search=""
              act={{ id: "open", label: "Open record", primary: true, onSelect: () => navigate(`${people.path}/${encodeURIComponent(person.id)}`) }}
              step={{
                previous: at > 0 ? () => setIndex(at - 1) : undefined,
                next: at + 1 < rows.length ? () => setIndex(at + 1) : undefined,
              }}
            />
          </div>
        );
      }}
    </PageState>
  );
}
