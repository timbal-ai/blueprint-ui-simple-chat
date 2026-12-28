import { useId, useState, type FormEvent, type ReactNode } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { RECORD_STATES } from "@/gallery/sample-states";
import { save } from "@/house/confirm/save";
import { monthName, today } from "@/house/format";
import { PayStatement } from "@/house/record/pay-statement";
import { RecordPage, RecordSection, RecordState } from "@/house/record/record-page";
import { StateMark } from "@/house/state/state-mark";
import { dateOf, dayOf } from "@/house/time/period";
import { apiSend } from "@/lib/api/request";
import { invalidateApi, useApiQuery } from "@/lib/api/use-api-query";
import { backState } from "@/lib/list-return";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { Button } from "@/stacks/ui/button";
import { DatePicker } from "@/house/controls/date-picker";
import { EmptyState } from "@/stacks/ui/empty-state";
import { Input } from "@/stacks/ui/input";
import { Textarea } from "@/stacks/ui/textarea";

import type { Machine, Person } from "./record-data";

/** A subrecord always goes back to its owner, with the original list query intact. */
function RecordAction<T extends { name: string }>({
  collection,
  title,
  children,
}: {
  collection: "machines" | "people";
  title: string;
  children: (owner: T, back: string) => ReactNode;
}) {
  const { id = "" } = useParams();
  const { search, pathname } = useLocation();
  const owner = useApiQuery<T>(`/api/gallery/${collection}/${encodeURIComponent(id)}`);
  const list = collection === "machines" ? "/gallery/screens/fleet" : "/gallery/screens/people";
  const back = owner.data ? `${list}/${encodeURIComponent(id)}${search}` : `${list}${search}`;
  const label = owner.data?.name ?? (collection === "machines" ? "Fleet" : "People");
  return (
    <PageBody width="full">
      <ScreenHeader title={title} back={{ to: back, label }} />
      <RecordState
        key={pathname}
        query={owner}
        missing={{
          title: "Record not found",
          action: {
            label: `Back to ${label}`,
            href: back,
          },
        }}
      >
        {(data) => children(data, back)}
      </RecordState>
    </PageBody>
  );
}

type Edit = { change: object; before: object };

/** The examples' small forms update only the fields they own. Failed writes keep the draft. */
function Editor({
  title,
  owner,
  collection,
  back,
  read,
  children,
}: {
  title: string;
  owner: string;
  collection: "people" | "machines";
  back: string;
  read: (values: FormData) => Edit | null;
  children: ReactNode;
}) {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { state } = useLocation();
  const returnToOwner = () => navigate(back, { replace: true, state: backState(state, back) });
  const [saving, setSaving] = useState(false);
  const formId = useId();
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    const edit = read(new FormData(event.currentTarget));
    if (!edit) return;
    setSaving(true);
    const patch = (values: object) => apiSend(`/api/gallery/${collection}/${encodeURIComponent(id)}`, "PATCH", values);
    const result = await save({
      send: () => patch(edit.change),
      undo: () => patch(edit.before),
      done: "Saved",
      refresh: () => invalidateApi(`/api/gallery/${collection}`),
    });
    setSaving(false);
    if (result) returnToOwner();
  };
  return (
    <RecordPage title={title} line={owner}>
      <RecordSection>
        <form id={formId} className="flex min-w-0 flex-col gap-4" onSubmit={submit}>
          {children}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" disabled={saving} onClick={returnToOwner}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={saving}>
              Save
            </Button>
          </div>
        </form>
      </RecordSection>
    </RecordPage>
  );
}

/** @job Update a person's contact, notes or certification on its own route. */
export function PersonEditScreen({ section }: { section: "contact" | "notes" | "certificate" }) {
  const { certificateId } = useParams();
  const title = section === "contact" ? "Edit contact" : section === "notes" ? "Edit notes" : certificateId === "new" ? "Add a certificate" : "Edit certificate";
  return (
    <RecordAction<Person> collection="people" title={title}>
      {(p, back) => {
        const common = { title, back, owner: p.name, collection: "people" as const };
        if (section === "contact")
          return (
          <Editor {...common} read={(data) => ({
            change: { email: String(data.get("email")).trim(), phone: String(data.get("phone")).trim() },
            before: { email: p.email, phone: p.phone },
          })}>
            <Input label="Email" type="email" name="email" defaultValue={p.email} required />
            <Input label="Phone" type="tel" name="phone" defaultValue={p.phone} required pattern=".*\S.*" />
          </Editor>
        );
        if (section === "notes")
          return (
          <Editor {...common} read={(data) => ({ change: { notes: String(data.get("notes")).trim() || null }, before: { notes: p.notes } })}>
            <Textarea label="Notes" name="notes" defaultValue={p.notes ?? ""} />
          </Editor>
        );
        const certificate = p.certificates.find((item) => item.id === certificateId);
        if (!certificate && certificateId !== "new") return <EmptyState title="Certificate not found" className="mx-auto" />;
        return <CertificateEditor person={p} certificate={certificate} title={title} back={back} />;
      }}
    </RecordAction>
  );
}

function CertificateEditor({ person, certificate, title, back }: { person: Person; certificate?: Person["certificates"][number]; title: string; back: string }) {
  const [expires, setExpires] = useState(() => certificate ? dateOf(certificate.expires) : null);
  const [invalid, setInvalid] = useState(false);
  const read = (data: FormData) => {
    if (!expires) {
      setInvalid(true);
      return null;
    }
    const next = {
      id: certificate?.id ?? crypto.randomUUID(),
      name: String(data.get("name")).trim(),
      issuer: String(data.get("issuer")).trim(),
      expires: dayOf(expires),
    };
    const certificates = certificate ? person.certificates.map((item) => item.id === next.id ? next : item) : [...person.certificates, next];
    return { change: { certificates }, before: { certificates: person.certificates } };
  };
  return (
    <Editor collection="people" title={title} owner={person.name} back={back} read={read}>
      <Input label="Certificate" name="name" defaultValue={certificate?.name} required pattern=".*\S.*" />
      <Input label="Issuer" name="issuer" defaultValue={certificate?.issuer} />
      <DatePicker label="Lapses on" value={expires} onValueChange={(value) => { setExpires(value); setInvalid(!value); }} />
      {invalid ? <span role="alert" className="text-xs text-danger-text">Choose the expiry date.</span> : null}
    </Editor>
  );
}

/** @job Add a document's reference to a person or machine, without uploading a file. */
export function PaperScreen({ source }: { source: "fleet" | "people" }) {
  const collection = source === "fleet" ? "machines" : "people";
  const title = source === "fleet" ? "Add a paper" : "Add a document";
  return (
    <RecordAction<Person | Machine> collection={collection} title={title}>
      {(owner, back) => (
        <Editor collection={collection} title={title} owner={owner.name} back={back} read={(data) => {
          const added = { id: crypto.randomUUID(), name: String(data.get("name")).trim(), kind: String(data.get("kind")).trim(), dated: today() };
          return { change: { documents: [...owner.documents, added] }, before: { documents: owner.documents } };
        }}>
          <Input label="Document name" name="name" required pattern=".*\S.*" />
          <Input label="Kind" name="kind" required pattern=".*\S.*" />
        </Editor>
      )}
    </RecordAction>
  );
}

/** @job Read one period's pay and return to the person. */
export function PersonPayslipScreen() {
  const { month } = useParams();
  return (
    <RecordAction<Person> collection="people" title="Payslip">
      {(person) => {
        const slip = person.payslips.find((item) => item.id === month);
        if (!slip) return <EmptyState title="Payslip not found" className="mx-auto" />;
        const state = RECORD_STATES[slip.state];
        const lines = slip.lines.map((line) => ({ ...line, note: line.detail }));
        return (
          <RecordPage title="Payslip" line={person.name} state={<StateMark tone={state.tone}>{state.label}</StateMark>}>
            <RecordSection>
              <PayStatement
                period={monthName(slip.month)}
                earnings={lines.filter((line) => line.amount >= 0)}
                deductions={lines.filter((line) => line.amount < 0).map((line) => ({ ...line, amount: -line.amount }))}
              />
            </RecordSection>
          </RecordPage>
        );
      }}
    </RecordAction>
  );
}
