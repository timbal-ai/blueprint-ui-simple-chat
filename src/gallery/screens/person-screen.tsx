import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import { PersonActions } from "@/gallery/house/header-actions";
import { dayMonth, dayMonthYear, daysBetween, money, monthName, num, today } from "@/house/format";
import { formatPeriod } from "@/house/time/period";
import { Mail, Pencil, Plus } from "@/house/icons";
import { ActivityTimeline } from "@/house/record/activity-timeline";
import { FactRow, FactsGroup } from "@/house/record/record-fields";
import { DocumentList } from "@/house/record/document-list";
import { RecordPage, RecordRows, RecordSection, RecordState } from "@/house/record/record-page";
import { StateMark } from "@/house/state/state-mark";
import { StatusBadge } from "@/house/state/status-badge";
import { apiSend } from "@/lib/api/request";
import { useApiQuery } from "@/lib/api/use-api-query";
import { useListReturn } from "@/lib/list-return";
import { safeHref } from "@/lib/safe-url";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { IconButton } from "@/stacks/ui/icon-button";

import { RECORD_STATES } from "../sample-states";
import type { Absence, Certificate, Person } from "./record-data";
import { listHref, people, useRecordSteps } from "./record-list";

const DUE_SOON = 45;
/** A payslip held for a person to look at before it goes to the payroll office: the one exception of the list. */
const TO_REVIEW = <StatusBadge tone={RECORD_STATES.review.tone}>{RECORD_STATES.review.label}</StatusBadge>;

/**
 * Only the exception is marked. A lapsed certificate takes the page's one filled badge; one due within
 * six weeks says its date in the warning ink; the valid ones say their date and nothing else.
 */
function certificateState(certificate: Certificate) {
  const left = daysBetween(today(), certificate.expires);
  if (left < 0) return { value: dayMonthYear(certificate.expires), end: <StatusBadge tone="danger">Lapsed</StatusBadge> };
  if (left <= DUE_SOON)
    return {
      value: (
        <span data-tone="warning" className="text-tone-fg">
          Renew by {dayMonthYear(certificate.expires)}
        </span>
      ),
    };
  return { value: `Until ${dayMonthYear(certificate.expires)}` };
}

/** How long someone has been here, in the largest unit that is at least one. */
function tenure(from: string) {
  const days = daysBetween(from, today());
  if (days < 60) return `${num(days)} ${days === 1 ? "day" : "days"}`;
  if (days < 730) return `${num(Math.floor(days / 30.44))} months`;
  return `${num(Math.floor(days / 365.25))} years`;
}

/**
 * A technician's record: who they are, whether they are cleared to work, what
 * they were paid. The dense form of a record's page: a line of figures, two
 * sections and the history in the main column, the facts in a side column.
 *
 * @job Keep a technician cleared to work.
 * @see The certificates, with the one to renew.
 * @act Open a certificate or a payslip.
 * @why A person is read for many facts at once (contact, contract, manager, leave); the side column keeps them out of the main column's way, as Shopify's customer page does.
 */
export default function PersonScreen() {
  const { id = "p-014" } = useParams();
  return <PersonRecord key={id} id={id} />;
}

function PersonRecord({ id }: { id: string }) {
  const { search, state } = useLocation();
  const back = listHref(people.path, search, state);
  const base = `${people.path}/${encodeURIComponent(id)}`;
  const step = useRecordSteps(people, id);
  useListReturn();
  const person = useApiQuery<Person>(`/api/gallery/people/${encodeURIComponent(id)}`);
  const [allSlips, setAllSlips] = useState(false);
  const [allReports, setAllReports] = useState(false);
  const navigate = useNavigate();
  const addNote = async (p: Person, text: string) => {
    await apiSend(`/api/gallery/people/${encodeURIComponent(id)}`, "PATCH", {
      history: [{ id: crypto.randomUUID(), kind: "note", at: new Date().toISOString(), title: "Note", who: "You", body: text }, ...p.history],
    });
    person.refresh();
  };
  const data = person.data;
  const mail = data ? safeHref(`mailto:${data.email}`) : null;

  return (
    <PageBody>
      <ScreenHeader
        back={{ to: back, label: "People", groupControls: true }}
        title={data?.name}
        actions={
          data ? (
            <PersonActions
              person={data}
              search={search}
              step={step}
              act={mail ? { id: "message", label: "Message", icon: <Mail />, onSelect: () => window.location.assign(mail) } : undefined}
            />
          ) : null
        }
      />
      <RecordState query={person} aside missing={{ title: "Not on the staff list", description: "This person's record is not here, or was removed.", action: { label: "Back to people", onClick: () => navigate(back) } }}>
        {(p) => {
          const due = p.certificates.filter((certificate) => daysBetween(today(), certificate.expires) <= DUE_SOON).length;
          const latest = p.payslips[0];
          return (
            <RecordPage
              title={p.name}
              line={`${p.role} · ${p.site}`}
              figures={[
                { label: "With us", value: tenure(p.since), hint: `Since ${dayMonthYear(p.since)}` },
                { label: "Holiday left", value: `${num(p.holiday.left)} of ${num(p.holiday.of)} days` },
                { label: "Certificates to renew", value: num(due) },
                latest ? { label: "Last net pay", value: money(latest.net, true), hint: monthName(latest.month) } : null,
              ]}
              history={<ActivityTimeline label={`What happened in ${p.name}'s record`} events={p.history} visible={5} onNote={(text) => addNote(p, text)} />}
              aside={
                <>
                  <FactsGroup>
                    {p.away ? (
                      <StateMark tone="info" progress="none">
                        {p.away.reason} from {dayMonth(p.away.from)} to {dayMonth(p.away.to)}
                      </StateMark>
                    ) : (
                      <StateMark tone="success">At work</StateMark>
                    )}
                  </FactsGroup>
                  <FactsGroup title="Contact" action={<EditGlyph label="contact" onEdit={() => navigate(`${base}/contact/edit${search}`, { state })} />}>
                    {mail ? (
                      <FactRow>
                        <a href={safeHref(`mailto:${p.email}`) ?? undefined} className="text-brand-ink hover:underline">
                          {p.email}
                        </a>
                      </FactRow>
                    ) : null}
                    <FactRow>{p.phone}</FactRow>
                    <FactRow quiet>Speaks {p.language}</FactRow>
                  </FactsGroup>
                  <FactsGroup title="Contract">
                    <FactRow label="Type">{p.contract.type}</FactRow>
                    {p.ends ? <FactRow label="Ends">{dayMonthYear(p.ends)}</FactRow> : null}
                    <FactRow label="Hours">{p.contract.hours}</FactRow>
                    <FactRow label="Team">{p.team}</FactRow>
                    <FactRow label="Pay group">{p.contract.payGroup}</FactRow>
                    <FactRow label="Since">{dayMonthYear(p.since)}</FactRow>
                    {p.onCall ? <FactRow label="On call">On the rota</FactRow> : null}
                  </FactsGroup>
                  {/* The leave the state already names is not said again. */}
                  {p.absences.some((absence) => absence.from !== p.away?.from) ? (
                    <FactsGroup title="Time off">
                      {p.absences.filter((absence) => absence.from !== p.away?.from).map((absence) => (
                        <AbsenceLine key={absence.id} absence={absence} />
                      ))}
                    </FactsGroup>
                  ) : null}
                  {p.manager ? <FactsGroup title="Manager">
                    <Link state={state} to={`/gallery/screens/people/${encodeURIComponent(p.manager.id)}${search}`} className="-ml-2 flex min-w-0 items-center gap-2.5 rounded-lg px-2 py-1 outline-none hover:bg-fill-hover focus-visible:shadow-(--shadow-focus)">
                      <Avatar name={p.manager.name} size="xs" />
                      <span className="flex min-w-0 flex-col">
                        <span className="truncate text-body text-ink">{p.manager.name}</span>
                        <span className="truncate text-xs text-ink-secondary">{p.manager.role}</span>
                      </span>
                    </Link>
                  </FactsGroup> : null}
                  {p.reports.length ? (
                    <FactsGroup title={`Direct reports · ${num(p.reports.length)}`}>
                      {(allReports ? p.reports : p.reports.slice(0, 3)).map((report) => (
                        <FactRow key={report.id}>
                          <Link state={state} to={`/gallery/screens/people/${encodeURIComponent(report.id)}${search}`} className="hover:underline">
                            {report.name}
                          </Link>
                          <span className="text-ink-secondary"> · {report.role}</span>
                        </FactRow>
                      ))}
                      {p.reports.length > 3 ? (
                        <FactRow>
                          <Button variant="ghost" size="sm" onClick={() => setAllReports(!allReports)}>
                            {allReports ? "Show fewer" : `Show ${num(p.reports.length - 3)} more`}
                          </Button>
                        </FactRow>
                      ) : null}
                    </FactsGroup>
                  ) : null}
                  <FactsGroup title="Notes" action={<EditGlyph label="notes" onEdit={() => navigate(`${base}/notes/edit${search}`, { state })} />}>
                    <FactRow quiet={!p.notes}>{p.notes ?? "None"}</FactRow>
                  </FactsGroup>
                </>
              }
            >
              <RecordSection
                title="Certificates"
                flush
                add={{ label: "Add a certificate", onAdd: () => navigate(`${base}/certificates/new${search}`, { state }) }}
                action={
                  p.certificates.length ? (
                    <IconButton variant="ghost" size="sm" aria-label="Add a certificate" onClick={() => navigate(`${base}/certificates/new${search}`, { state })}>
                      <Plus />
                    </IconButton>
                  ) : null
                }
              >
                {p.certificates.length ? (
                  <RecordRows
                    href={(key) => `${base}/certificates/${encodeURIComponent(key)}${search}`}
                    rows={[...p.certificates]
                      .sort((a, b) => a.expires.localeCompare(b.expires))
                      .map((certificate) => ({ id: certificate.id, label: certificate.name, detail: certificate.issuer, ...certificateState(certificate) }))}
                  />
                ) : null}
              </RecordSection>
              <RecordSection
                title="Payslips"
                flush
                action={
                  p.payslips.length > 3 ? (
                    <Button variant="ghost" size="sm" onClick={() => setAllSlips(!allSlips)}>
                      {allSlips ? "Show fewer" : `Show all ${num(p.payslips.length)}`}
                    </Button>
                  ) : null
                }
              >
                {p.payslips.length ? (
                  <RecordRows
                    href={(key) => `${base}/payslips/${encodeURIComponent(key)}${search}`}
                    rows={(allSlips ? p.payslips : p.payslips.slice(0, 3)).map((payslip) => ({
                      id: payslip.id,
                      label: monthName(payslip.month),
                      value: money(payslip.net, true),
                      end: payslip.state === "review" ? TO_REVIEW : null,
                    }))}
                  />
                ) : null}
              </RecordSection>
              <RecordSection
                title="Documents"
                flush
                fold={p.documents.length ? { chips: p.documents.map((document) => document.name) } : undefined}
                add={{ label: "Add a document", onAdd: () => navigate(`${base}/documents/new${search}`, { state }) }}
                action={p.documents.length ? (
                  <IconButton variant="ghost" size="sm" aria-label="Add a document" onClick={() => navigate(`${base}/documents/new${search}`, { state })}>
                    <Plus />
                  </IconButton>
                ) : null}
              >
                {p.documents.length ? (
                  <DocumentList
                    label="Staff documents"
                    flush
                    documents={p.documents.map(({ dated, kind, sizeKb, ...document }) => ({
                      ...document, updated: dated, kind: sizeKb ? `${kind} · ${num(sizeKb)} KB` : kind,
                    }))}
                  />
                ) : null}
              </RecordSection>
            </RecordPage>
          );
        }}
      </RecordState>
    </PageBody>
  );
}

/** The edit glyph at a side group's title. */
function EditGlyph({ label, onEdit }: { label: string; onEdit: () => void }) {
  return (
    <IconButton variant="ghost" size="sm" aria-label={`Edit ${label}`} onClick={onEdit}>
      <Pencil />
    </IconButton>
  );
}

/** A time off ahead: what and when; one still waiting for its answer says so in the warning ink. */
function AbsenceLine({ absence }: { absence: Absence }) {
  return (
    <FactRow>
      {absence.kind} · {formatPeriod({ from: absence.from, to: absence.to }, today())}
      {absence.state === "waiting" ? (
        <span data-tone="warning" className="block text-tone-fg">
          Waiting for an answer
        </span>
      ) : null}
    </FactRow>
  );
}
