import { ChangelogEntry, type ChangeItem } from "@/stacks/ui/changelog-entry";

const CHANGES: ChangeItem[] = [
  { kind: "new", text: "Schedule any saved report daily, weekly or on the first of the month." },
  { kind: "improved", text: "Exports of 50,000 rows finish about three times faster." },
  { kind: "fixed", text: "Filters no longer reset when you switch workspaces." },
];

export default function ChangelogEntrySample() {
  return (
    <ChangelogEntry
      version="v2.8"
      date="Mar 14"
      dateTime="2026-03-14"
      title="Scheduled reports"
      description="Send a saved report to your team by email or Slack, on the schedule you choose."
      changes={CHANGES}
      details={
        <>
          <p>A schedule runs in the workspace time zone and skips a send when the report has no new rows.</p>
          <p>Owners can pause every schedule at once from Settings, for example during a data migration.</p>
        </>
      }
      author={{ name: "Priya Raman", role: "Product engineer" }}
    />
  );
}
