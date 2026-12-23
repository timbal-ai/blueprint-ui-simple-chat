import { today } from "@/house/format";
import { FailureLog } from "@/house/usage/failure-log";

export default function Sample() {
  return (
    <FailureLog
      label="Today’s runs"
      subject="Agent"
      className="mx-auto max-w-3xl"
      entries={[
        { id: "5", label: "Inbox triage", at: `${today()}T10:48:00`, failed: true, reason: "Mailbox permission expired" },
        { id: "4", label: "Daily digest", at: `${today()}T10:15:00`, failed: false },
        { id: "3", label: "Order review", at: `${today()}T09:40:00`, failed: true, reason: "Missing reference number" },
        { id: "2", label: "Research", at: `${today()}T09:32:00`, failed: true, reason: "Search timed out" },
        { id: "1", label: "Ticket labels", at: `${today()}T08:17:00`, failed: false },
      ]}
    />
  );
}
