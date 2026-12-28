import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { save } from "@/house/confirm/save";
import { addDays, dayMonthYear, today } from "@/house/format";
import { expiryOf, type DocumentRow } from "@/house/record/document-list-model";
import { RecordPage, RecordSection, RecordState } from "@/house/record/record-page";
import { dateOf, dayOf } from "@/house/time/period";
import { apiRequest, apiSend } from "@/lib/api/request";
import { invalidateApi, useApiQuery } from "@/lib/api/use-api-query";
import { useRecordReturn } from "@/lib/list-return";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { Button } from "@/stacks/ui/button";
import { DatePicker } from "@/house/controls/date-picker";
import { EmptyState } from "@/stacks/ui/empty-state";

import { TECHNICIAN_API, TECHNICIAN_PATH, type Technician } from "./technician-data";

/**
 * @job Record a certificate renewal.
 * @see The date on the previous certificate.
 * @act Save its new expiry.
 */
export default function RenewalScreen() {
  const { id } = useParams();
  const technician = useApiQuery<Technician>(TECHNICIAN_API);
  const way = useRecordReturn(TECHNICIAN_PATH);
  return (
    <PageBody width="full">
      <ScreenHeader title="Renew certificate" back={{ to: way.back, label: technician.data?.name ?? "Technician" }} />
      <RecordState query={technician} sections={1}>
        {(person) => {
          const doc = person.documents.find((item) => item.id === id);
          if (!doc) return <EmptyState variant="no-results" title="No such certificate" className="mx-auto" />;
          const stand = expiryOf(doc, today(), 30).stand;
          if (stand !== "expired" && stand !== "soon") return <EmptyState variant="no-results" title="No renewal due" className="mx-auto" />;
          return <Renewal key={doc.id} doc={doc} name={person.name} />;
        }}
      </RecordState>
    </PageBody>
  );
}

function Renewal({ doc, name }: { doc: DocumentRow; name: string }) {
  const [expires, setExpires] = useState<Date | null>(null);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const way = useRecordReturn(TECHNICIAN_PATH);
  const earliest = addDays(doc.expires && doc.expires > today() ? doc.expires : today(), 1);
  const update = async (replacement: DocumentRow, expected: string | undefined) => {
    const latest = await apiRequest<Technician>(TECHNICIAN_API);
    const current = latest.documents.find((item) => item.id === doc.id);
    if (!current || current.expires !== expected) throw new Error("This certificate has changed.");
    return apiSend(TECHNICIAN_API, "PATCH", { documents: latest.documents.map((item) => item.id === doc.id ? replacement : item) });
  };
  const renew = async () => {
    if (!expires || dayOf(expires) < earliest || saving) return;
    const next = dayOf(expires);
    setSaving(true);
    const result = await save({
      send: () => update({ ...doc, expires: next, updated: today() }, doc.expires),
      undo: () => update(doc, next),
      refresh: () => invalidateApi(TECHNICIAN_API),
      done: `${doc.name} renewed`,
    });
    setSaving(false);
    if (result !== undefined) navigate(way.back, { replace: true, state: way.state });
  };
  return (
    <RecordPage title={doc.name} line={`${name} · Valid until ${dayMonthYear(doc.expires)}`}>
      <RecordSection>
        <div className="flex flex-col gap-4">
          <DatePicker label="New expiry" min={dateOf(earliest)} value={expires} onValueChange={setExpires} />
          <div className="flex justify-end">
            <Button variant="primary" disabled={!expires || dayOf(expires) < earliest} loading={saving} onClick={() => void renew()}>
              Save renewal
            </Button>
          </div>
        </div>
      </RecordSection>
    </RecordPage>
  );
}
