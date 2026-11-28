import { useState } from "react";

import { ActivityFeed, type ActivityItem } from "@/blocks/activity-feed/activity-feed";
import { DetailList } from "@/blocks/record-sheet/detail-list";
import { RecordSheet } from "@/blocks/record-sheet/record-sheet";
import type { Demo } from "@/gallery/demo";
import { Badge } from "@/ui/badge";
import { Button } from "@/ui/button";

const NOW = new Date(2026, 10, 28, 16, 30);
const at = (daysAgo: number, hour: number, minute = 0) => new Date(2026, 10, 28 - daysAgo, hour, minute);

const FIELDS = [
  { label: "Owner", value: "Grace Hopper" },
  { label: "Reference", value: "REC-2041", copyText: "REC-2041" },
  { label: "Created", value: "12 Nov 2026" },
  { label: "Amount", value: "$4,280.00" },
  { label: "Notes", value: null },
];

const HISTORY: ActivityItem[] = [
  { id: "1", at: at(0, 15, 48), actor: "Grace Hopper", summary: "approved the request", tone: "success" },
  { id: "2", at: at(0, 11, 5), actor: "Alan Turing", summary: "left a comment", detail: "Amount matches the purchase order." },
  { id: "3", at: at(1, 17, 20), summary: "Reminder sent to the owner" },
  { id: "4", at: at(1, 9, 2), actor: "Ada Lovelace", summary: "changed the amount", detail: "$3,900.00 to $4,280.00" },
  { id: "5", at: at(6, 14, 30), summary: "Validation failed: missing tax id", tone: "danger" },
  { id: "6", at: at(16, 10, 12), actor: "Ada Lovelace", summary: "created the record" },
];

function Opener({ loading, error }: { loading?: boolean; error?: boolean }) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open record</Button>
      <RecordSheet
        open={open}
        onOpenChange={setOpen}
        title="REC-2041"
        subtitle="Purchase request · Operations"
        status={
          <Badge tone="warning" dot>
            Pending
          </Badge>
        }
        loading={loading}
        error={error ? { message: "This record could not be loaded.", onRetry: () => undefined } : null}
        onPrevious={() => undefined}
        onNext={() => undefined}
        tabs={[
          { id: "details", label: "Details", content: <DetailList items={FIELDS} /> },
          { id: "activity", label: "Activity", content: <ActivityFeed items={HISTORY} now={NOW} /> },
        ]}
        footer={
          <>
            <Button>Reject</Button>
            <Button variant="primary">Approve</Button>
          </>
        }
      />
    </>
  );
}

const demo: Demo = {
  title: "RecordSheet, DetailList and ActivityFeed",
  summary: "One record beside its list: its fields, its history, its actions.",
  states: [
    { id: "details", label: "DetailList", render: () => <div className="max-w-md"><DetailList items={FIELDS} /></div> },
    { id: "details-two", label: "DetailList, two columns", render: () => <DetailList columns={2} items={[...FIELDS, { label: "Team", value: "Operations" }]} /> },
    { id: "activity", label: "ActivityFeed", render: () => <div className="max-w-md"><ActivityFeed items={HISTORY} now={NOW} hasMore onLoadMore={() => undefined} /></div> },
    { id: "activity-loading", label: "ActivityFeed, loading", render: () => <div className="max-w-md"><ActivityFeed items={[]} loading /></div> },
    { id: "activity-empty", label: "ActivityFeed, empty", render: () => <div className="max-w-md"><ActivityFeed items={[]} empty={{ title: "No activity yet" }} /></div> },
    { id: "sheet", label: "RecordSheet open", solo: true, render: () => <Opener /> },
    { id: "sheet-loading", label: "RecordSheet loading", solo: true, render: () => <Opener loading /> },
    { id: "sheet-error", label: "RecordSheet error", solo: true, render: () => <Opener error /> },
  ],
};

export default demo;
