import { useNavigate, useParams } from "react-router-dom";

import { toast } from "@/house/controls/toast";
import { num } from "@/house/format";
import { PageState } from "@/house/layout/page-state";
import { useTableAddress } from "@/house/list/use-table-address";
import { ActivityTimeline } from "@/house/record/activity-timeline";
import { ContactRecord, type Contact } from "@/house/record/contact-record";
import { FactRow, FactsGroup } from "@/house/record/record-fields";
import { RecordPage, RecordSection, RecordState } from "@/house/record/record-page";
import { apiSend } from "@/lib/api/request";
import { useApiQuery } from "@/lib/api/use-api-query";
import { useListReturn, useRecordReturn } from "@/lib/list-return";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { Avatar } from "@/stacks/ui/avatar";

import { contactPath, CONTACTS_PATH, LIFECYCLE, OWNERS, TAGS } from "./sales-data";

const PATH = "/api/gallery/contacts";

/**
 * A block as the whole screen: the list with a preview beside it, whose name
 * is the link to the contact's page. Where the preview does not fit, the row
 * is that link.
 *
 * @job Find someone and pick up where the team left off.
 * @see Who was last contacted, and by whom.
 * @act Open them, or email or call from the preview.
 */
export default function ContactsScreen() {
  const contacts = useApiQuery<Contact[]>(PATH);
  const address = useTableAddress({ filters: { owner: "owner", stage: "stage" } });
  useListReturn();
  return (
    <PageBody width="full">
      <ScreenHeader description={contacts.data ? `${num(contacts.data.length)} people` : undefined} />
      <PageState query={contacts} skeleton="page">
        {(rows) => (
          <ContactRecord
            contacts={rows}
            owners={OWNERS}
            stages={LIFECYCLE}
            tags={TAGS}
            rowHref={contactPath}
            address={address}
            onChange={async (contact, patch) => {
              await apiSend(`${PATH}/${encodeURIComponent(contact.id)}`, "PATCH", patch);
              contacts.refresh();
            }}
            onReach={async (contact, channel) => {
              await navigator.clipboard.writeText(contact[channel]);
              toast("Copied");
            }}
          />
        )}
      </PageState>
    </PageBody>
  );
}

/**
 * The page a contact's row opens.
 *
 * @job Prepare the next call with one contact.
 * @see What was last said.
 * @act Read the history before calling.
 */
export function ContactScreen() {
  const { id = "tidehouse" } = useParams();
  const navigate = useNavigate();
  const way = useRecordReturn(CONTACTS_PATH);
  const contact = useApiQuery<Contact>(`${PATH}/${encodeURIComponent(id)}`);
  return (
    <PageBody width="full">
      <ScreenHeader back={{ to: way.back, label: "Contacts" }} title={contact.data?.name} />
      <RecordState query={contact} aside sections={1} missing={{ title: "No such contact", description: "It may have been removed.", action: { label: "Back to contacts", onClick: () => navigate(way.back) } }}>
        {(row) => (
          <RecordPage
            title={row.name}
            media={<Avatar name={row.name} size="md" />}
            line={`${row.position} · ${row.company}`}
            aside={
              <FactsGroup title="Contact">
                <FactRow label="Owner">{row.owner}</FactRow>
                <FactRow label="Email">{row.email}</FactRow>
                <FactRow label="Phone">{row.phone}</FactRow>
              </FactsGroup>
            }
          >
            <RecordSection title="History">
              <ActivityTimeline label={`History with ${row.name}`} events={row.history} />
            </RecordSection>
          </RecordPage>
        )}
      </RecordState>
    </PageBody>
  );
}
