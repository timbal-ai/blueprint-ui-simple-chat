import { dayMonth, dayMonthYear, num, today as todayIso } from "@/house/format";
import { FileText } from "@/house/icons";
import { Truncated } from "@/house/layout/truncated";
import { words } from "@/house/locale";
import { StatusBadge } from "@/house/state/status-badge";
import { RecordLink } from "@/lib/record-link";
import { safeHref } from "@/lib/safe-url";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";

import { documentOrder, type DocumentRow, type ExpiryStand } from "./document-list-model";

export type { DocumentRow } from "./document-list-model";

export interface DocumentListProps {
  /** Whose documents, for assistive tech: "Documents of Marta Pons". */
  label: string;
  documents: DocumentRow[];
  /** Match the inset and hairlines of RecordRows inside a flush RecordSection. */
  flush?: boolean;
  /** Days ahead that count as near to expiring. */
  soon?: number;
  /** YYYY-MM-DD the expiries count from. */
  today?: string;
  /** Opens a document that has no `href` of its own on its own route. */
  onOpen?: (doc: DocumentRow) => void;
  /** The one act a row may carry, when it applies: Renew on what expires, Ask to sign on what is unsigned. */
  action?: (doc: DocumentRow, stand: ExpiryStand) => { label: string; onClick: () => void } | { label: string; to: string } | null;
  /** The line said when there are none. */
  empty?: string;
  className?: string;
}

/**
 * A record's documents (contracts, certificates, licences, signed forms),
 * one line each: its name and kind, when it was last added, and its expiry
 * said only when it is near or past ("Expires in 12 days", "Expired 3 Mar"),
 * in the tone that carries it. What has expired comes first, then what
 * expires soonest; the rest keep their order. A row carries at most one act
 * (Renew, Ask to sign), and a name opens the file.
 *
 * It has no card of its own: it is a section of a record's page,
 * the add button in that section's heading.
 *
 * @avoid A shared drive of folders: that is `file-manager`. Every person's
 *   certificates at once: `CoverGrid` with a column per kind, or `TablePanel`.
 */
export function DocumentList({ label, documents, flush = false, soon = 30, today = todayIso(), onOpen, action, empty, className }: DocumentListProps) {
  if (documents.length === 0) return <p className={cn("text-body text-ink-tertiary", flush && "p-4", className)}>{empty ?? words.documents.none}</p>;
  return (
    <ul aria-label={label} className={cn("flex min-w-0 flex-col", flush ? "divide-y divide-hairline" : "-mx-2", className)}>
      {documentOrder(documents, today, soon).map(({ doc, stand, days }) => {
        const act = action?.(doc, stand);
        const safeLink = safeHref(doc.href);
        const name = <span className="text-body wrap-anywhere text-ink">{doc.name}</span>;
        const when = doc.updated ? (doc.updated.slice(0, 4) === today.slice(0, 4) ? dayMonth(doc.updated) : dayMonthYear(doc.updated)) : undefined;
        const line = [doc.kind, when ? words.documents.updated(when) : undefined].filter(Boolean).join(" · ");
        return (
          <li key={doc.id} className={cn("flex min-w-0 items-start gap-3", flush ? "px-4 py-2.5" : "px-2 py-2")}>
            <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-lg bg-surface-sunken text-icon [&_svg]:size-4">
              <FileText />
            </span>
            <span className="flex min-h-8 min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
              <span className="flex min-w-0 flex-1 basis-52 flex-col">
                {safeLink ? (
                  <a href={safeLink} target="_blank" rel="noopener noreferrer" className="min-w-0 rounded-md outline-none hover:underline focus-visible:shadow-(--shadow-focus)">
                    {name}
                  </a>
                ) : onOpen ? (
                  <button type="button" onClick={() => onOpen(doc)} className="min-w-0 rounded-md text-left outline-none hover:underline focus-visible:shadow-(--shadow-focus)">
                    {name}
                  </button>
                ) : (
                  name
                )}
                {line ? <Truncated text={line} className="text-xs text-ink-tertiary" /> : null}
              </span>
              <span className="flex min-w-0 flex-wrap items-center gap-2">
                {stand === "expired" ? (
                  <StatusBadge tone="danger">{words.documents.expired(dayMonthYear(doc.expires))}</StatusBadge>
                ) : stand === "soon" ? (
                  <StatusBadge tone="warning">{days === 0 ? words.documents.expiresToday : words.documents.expiresIn(num(days), days)}</StatusBadge>
                ) : stand === "valid" ? (
                  <span className="text-xs text-ink-tertiary tabular-nums">{words.documents.until(dayMonthYear(doc.expires))}</span>
                ) : null}
                {doc.state === undefined ? null : typeof doc.state === "string" ? (
                  <StatusBadge state={doc.state} />
                ) : (
                  <StatusBadge tone={doc.state.tone} progress={doc.state.progress}>
                    {doc.state.label}
                  </StatusBadge>
                )}
                {act && "to" in act ? (
                  <RecordLink to={act.to} aria-label={`${act.label} · ${doc.name}`} className="rounded-md px-1 py-1 text-body text-brand-ink hover:underline focus-visible:shadow-(--shadow-focus)">
                    {act.label}
                  </RecordLink>
                ) : act ? (
                  <Button size="xs" variant="secondary" onClick={act.onClick}>
                    {act.label}
                  </Button>
                ) : null}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
