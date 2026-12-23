import { useState } from "react";

import { SectionHeading } from "@/house/layout/panel";
import { PayStatement } from "@/house/record/pay-statement";
import { StatusBadge } from "@/house/state/status-badge";
import { Button } from "@/stacks/ui/button";
import { toast } from "@/house/controls/toast";

import { DEDUCTIONS, EARNINGS, EMPLOYER } from "./record-parts-data";
import { RECORD_STATES } from "../sample-states";

/**
 * A December payslip as a payroll page opens it from the run: net pay first,
 * what is paid and what is taken off with how each line is worked out, the
 * employer's contributions apart; two lines changed since November.
 */
export default function PayStatementSample() {
  const [checked, setChecked] = useState(false);
  const state = checked ? RECORD_STATES.checked : RECORD_STATES.toCheck;
  const check = () => {
    setChecked(true);
    toast("Statement checked", { action: { label: "Undo", onClick: () => setChecked(false) } });
  };
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5">
      <SectionHeading title="Marta Pons">
        <StatusBadge tone={state.tone} progress={state.progress}>{state.label}</StatusBadge>
      </SectionHeading>
      <PayStatement period="December 2026" payDate="2026-12-30" method="Transfer ··4821" earnings={EARNINGS} deductions={DEDUCTIONS} employer={EMPLOYER} previousNet={1_742.17} />
      {!checked ? <Button size="sm" variant="primary" className="self-end" onClick={check}>Mark as checked</Button> : null}
    </div>
  );
}
