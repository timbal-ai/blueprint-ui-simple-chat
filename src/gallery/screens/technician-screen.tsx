import { num, today } from "@/house/format";
import { ActivityTimeline } from "@/house/record/activity-timeline";
import { DocumentList } from "@/house/record/document-list";
import { expiryOf } from "@/house/record/document-list-model";
import { RecordPage, RecordSection, RecordState } from "@/house/record/record-page";
import { FactRow, FactsGroup } from "@/house/record/record-fields";
import { StateMark } from "@/house/state/state-mark";
import { apiRequest, apiSend } from "@/lib/api/request";
import { invalidateApi, useApiQuery } from "@/lib/api/use-api-query";
import { useListReturn } from "@/lib/list-return";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { Avatar } from "@/stacks/ui/avatar";
import { toast } from "@/house/controls/toast";

import { renewPath, TECHNICIAN_API, type Technician } from "./technician-data";

/**
 * The shelf's record screen, one engineer's own page: what has expired said
 * first with the one thing to do, their documents as a section (what expired
 * at the top, Renew on it), their region and papers quiet at the side, the
 * history last with a box for a note.
 *
 * @job Keep an engineer's certificates valid.
 * @see The expired card, first in the documents.
 * @act Renew it.
 */
export default function TechnicianScreen() {
  const technician = useApiQuery<Technician>(TECHNICIAN_API);
  useListReturn();

  const addNote = async (person: Technician, text: string) => {
    const note = { id: crypto.randomUUID(), at: new Date().toISOString(), kind: "note", title: "Note", who: "You", body: text };
    await apiSend(TECHNICIAN_API, "PATCH", { events: [note, ...person.events] });
    invalidateApi(TECHNICIAN_API);
    const undo = async () => {
      const latest = await apiRequest<Technician>(TECHNICIAN_API);
      await apiSend(TECHNICIAN_API, "PATCH", { events: latest.events.filter((event) => event.id !== note.id) });
      invalidateApi(TECHNICIAN_API);
    };
    toast("Note added", { action: { label: "Undo", onClick: () => void undo().catch(() => toast.error("Could not undo the note")) } });
  };

  return (
    <PageBody width="full">
      <ScreenHeader title={technician.data?.name} />
      <RecordState query={technician} aside sections={1}>
        {(person) => {
          const stands = person.documents.map((doc) => expiryOf(doc, today(), 30).stand);
          const expired = person.documents.filter((_, index) => stands[index] === "expired");
          const soon = stands.filter((stand) => stand === "soon").length;
          return (
            <RecordPage
              title={person.name}
              media={<Avatar name={person.name} size="md" />}
              state={expired.length ? <StateMark tone="danger">Off lift work</StateMark> : <StateMark tone="success">Papers in order</StateMark>}
              line={person.role}
              notice={expired.length ? `${expired.map((doc) => doc.name).join(", ")} expired: renew it to put them back on lift work.` : undefined}
              aside={
                <FactsGroup title="Papers">
                  <FactRow label="Documents">{num(person.documents.length)}</FactRow>
                  {expired.length ? <FactRow label="Expired">{num(expired.length)}</FactRow> : null}
                  {soon ? <FactRow label="Expire soon">{num(soon)}</FactRow> : null}
                </FactsGroup>
              }
              history={
                <ActivityTimeline
                  label={`History of ${person.name}`}
                  events={person.events}
                  onNote={(text) => addNote(person, text)}
                />
              }
            >
              <RecordSection title="Documents" flush>
                <DocumentList
                  flush
                  label={`Documents of ${person.name}`}
                  documents={person.documents}
                  action={(doc, stand) => stand === "expired" || stand === "soon" ? { label: "Renew", to: renewPath(doc) } : null}
                />
              </RecordSection>
            </RecordPage>
          );
        }}
      </RecordState>
    </PageBody>
  );
}
