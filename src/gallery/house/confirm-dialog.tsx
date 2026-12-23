import { useState } from "react";

import { ConfirmButton, ConfirmDialog } from "@/house/confirm/confirm-dialog";
import { dayMonthYear, money } from "@/house/format";
import { SheetLines } from "@/house/record/record-detail";
import { dateOf, dayOf } from "@/house/time/period";
import { Button } from "@/stacks/ui/button";
import { DatePicker } from "@/house/controls/date-picker";
import { toast } from "@/house/controls/toast";

const BATCH = [
  { id: "fernbrook", label: "Fernbrook", detail: "4 invoices", value: money(12840) },
  { id: "quillon", label: "Quillon", detail: "3 invoices", value: money(6210) },
  { id: "tarn", label: "Tarn & Vale", detail: "3 invoices", value: money(4980) },
  { id: "osk", label: "Osk Works", detail: "2 invoices", value: money(2370) },
];
const BATCH_TOTAL = money(26400);
// Start on the last day of a six-week month, including in the short phone dialog.
const DUE = "2027-05-31";

/**
 * Two acts that cannot be undone, each behind its button: sending a batch of
 * invoices (what it acts on listed in the dialog) and deleting a draft, in
 * red. The first send fails once and the dialog stays open for another try.
 */
export default function ConfirmDialogSample() {
  const [asking, setAsking] = useState(false);
  const [sent, setSent] = useState(false);
  const [failedOnce, setFailedOnce] = useState(false);
  const [draft, setDraft] = useState(true);
  const [due, setDue] = useState(DUE);

  const send = async () => {
    await new Promise((resolve) => window.setTimeout(resolve, 700));
    if (!failedOnce) {
      setFailedOnce(true);
      throw new Error("The mail server did not answer");
    }
    setSent(true);
    toast.success("12 invoices sent", { description: `${BATCH_TOTAL} due ${dayMonthYear(due)}` });
  };
  const remove = () => {
    setDraft(false);
    toast("Draft INV-2141 deleted");
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="primary" size="sm" aria-haspopup="dialog" disabled={sent} onClick={() => setAsking(true)}>
        {sent ? "12 invoices sent" : "Send 12 invoices"}
      </Button>
      <ConfirmButton
        variant="secondary"
        label={draft ? "Delete draft" : "Draft deleted"}
        disabled={!draft}
        act="Delete"
        title="Delete the draft INV-2141?"
        description="Its lines and notes go with it."
        danger
        onConfirm={remove}
      />
      <Button
        variant="ghost"
        size="sm"
        onClick={() => {
          setSent(false);
          setFailedOnce(false);
          setDraft(true);
          setDue(DUE);
        }}
      >
        Reset
      </Button>

      <ConfirmDialog
        open={asking}
        onClose={() => setAsking(false)}
        act="Send"
        title="Send 12 invoices?"
        description="A sent invoice cannot be called back."
        onConfirm={send}
      >
        <SheetLines lines={BATCH} total={{ label: "Total", value: BATCH_TOTAL }} />
        <DatePicker label="Due date" value={dateOf(due)} onValueChange={(date) => date && setDue(dayOf(date))} />
      </ConfirmDialog>
    </div>
  );
}
