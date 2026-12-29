import { useState } from "react";

import { useExampleLook } from "@/gallery/look-switch";
import { StartPage } from "@/house/agent/start-page";
import { StartTurn } from "@/house/agent/start-turn";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { toast } from "@/house/controls/toast";
import { AmountBreakdown } from "@/house/figures/amount-breakdown";
import { money, num } from "@/house/format";
import { ActivityTimeline } from "@/house/record/activity-timeline";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { Button } from "@/stacks/ui/button";
import { EmptyState } from "@/stacks/ui/empty-state";

import { CLAIMS } from "./claims-data";

/**
 * Home insurance claims after a storm, decided one by one: a list would only
 * put off the first. The one that waits longest is open, with the quote, the
 * wind and the surveyor's visit; answering it brings the next.
 *
 * @job Answer the claim that waits longest.
 * @see Whether the policy covers it, and whether the quote is fair.
 * @act Pay it, or ask for another quote.
 */
export default function ClaimsStart() {
  useExampleLook({ accent: "#c2452d", nav: "rail", rail: "dark", corners: "tight" });
  const [waiting, setWaiting] = useState(CLAIMS);
  const [claim, ...next] = waiting;
  const settle = (message: string) => {
    setWaiting(next);
    toast(message, { action: { label: "Undo", onClick: () => setWaiting(waiting) } });
  };
  return (
    <PageBody width="full">
      <ScreenHeader description={`${num(waiting.length)} to answer`} />
      <StartPage opening="turn" name="Álex" line={claim ? `${claim.who} has waited the longest. ${num(next.length)} more came in with the storm.` : "Every claim of the storm has its answer."}>
        {claim ? (
          <StartTurn
            key={claim.id}
            title={`${claim.who}: ${claim.what.toLowerCase()}`}
            lead={claim.lead}
            next={next.map(({ id, who, what, waits }) => ({ id, title: who, note: `${what} · ${waits}` }))}
            onPick={(id) => setWaiting([...waiting.filter((item) => item.id === id), ...waiting.filter((item) => item.id !== id)])}
            answers={
              <>
                <Button size="sm" variant="secondary" onClick={() => settle(`Another quote asked of ${claim.who}`)}>Ask for another quote</Button>
                <ConfirmButton act={`Pay ${money(claim.asks - claim.own)}`} title={`Pay ${money(claim.asks - claim.own)} to ${claim.who}?`} description="It leaves today and cannot be called back." onConfirm={() => settle(`${claim.who} paid`)} />
              </>
            }
          >
            <dl className="grid gap-4 @3xl/page:grid-cols-3">
              {claim.facts.map(({ label, value }) => (
                <div key={label} className="flex min-w-0 flex-col gap-0.5">
                  <dt className="text-body text-ink-secondary">{label}</dt>
                  <dd className="text-heading text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="grid min-w-0 gap-6 @3xl/page:grid-cols-2">
              <AmountBreakdown plain title="What it comes to" lines={claim.lines} totalLabel="To pay" />
              <ActivityTimeline label="What happened" events={claim.history} />
            </div>
          </StartTurn>
        ) : (
          <EmptyState title="Nothing waits" description="The next claim opens here as it comes in." />
        )}
      </StartPage>
    </PageBody>
  );
}
