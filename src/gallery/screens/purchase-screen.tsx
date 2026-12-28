import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { save } from "@/house/confirm/save";
import { ago, dayMonth, money, today } from "@/house/format";
import { FileText, Receipt } from "@/house/icons";
import { ActivityTimeline } from "@/house/record/activity-timeline";
import { DecisionActs, type Decision } from "@/house/record/decision-queue";
import { nextWaiting } from "@/house/record/decision-queue-model";
import { RecordPage, RecordRows, RecordSection, RecordState } from "@/house/record/record-page";
import { FactRow, FactsGroup } from "@/house/record/record-fields";
import { HeaderActions } from "@/house/menu/header-actions";
import { StateMark } from "@/house/state/state-mark";
import { apiSend } from "@/lib/api/request";
import { invalidateApi, useApiQuery } from "@/lib/api/use-api-query";
import { neighbours, useRecordReturn } from "@/lib/list-return";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";

import { recordSteps } from "./record-list";
import { APPROVALS, CENTRES, decisionsOf, doneOf, historyOf, purchasePath, queueOf, totalOf, type Purchase } from "./approvals-data";

function stateOf(purchase: Purchase) {
  if (purchase.decided) return <StateMark tone="neutral" progress="complete">{doneOf(purchase)}</StateMark>;
  if (purchase.due && purchase.due < today()) return <StateMark tone="danger">Overdue</StateMark>;
  return <StateMark tone="warning">Waiting</StateMark>;
}

/**
 * One purchase request on its own page, opened from the queue: what it buys
 * and its total in one card whose foot decides it, the request and the
 * budget quiet at the side, its history last. Deciding moves on to the next
 * request that waits, with Undo for a refusal; previous and next walk the
 * queue as the list showed it.
 *
 * @job Decide one purchase on my budget.
 * @see The total, and the budget left after it.
 * @act Approve it or pay the invoice.
 */
export default function PurchaseScreen() {
  const { id = "PO-2291" } = useParams();
  const navigate = useNavigate();
  const way = useRecordReturn(APPROVALS);
  const purchase = useApiQuery<Purchase>(`/api/gallery/purchases/${encodeURIComponent(id)}`);
  const all = useApiQuery<Purchase[]>("/api/gallery/purchases");
  const centre = new URLSearchParams(way.search).get("centre");
  const queue = useMemo(() => queueOf(all.data ?? [], centre), [all.data, centre]);
  const steps = neighbours(queue, (row) => row.id === id);
  const [busy, setBusy] = useState(false);

  const decide = async (request: Purchase, decision: Decision) => {
    const path = `/api/gallery/purchases/${encodeURIComponent(request.id)}`;
    if (busy || request.decided || (decision.final && totalOf(request) > request.left)) return;
    setBusy(true);
    const answer = await save({
      send: () => apiSend(path, "PATCH", { decided: decision.id, decidedAt: new Date().toISOString() }),
      undo: decision.final ? undefined : () => apiSend(path, "PATCH", { decided: null, decidedAt: null }).then(() => navigate(purchasePath(request), { state: way.state })),
      refresh: () => invalidateApi("/api/gallery/purchases"),
      done: decision.id === "pay" ? `${money(totalOf(request))} paid to ${request.supplier}` : `${request.id} ${decision.done.toLowerCase()}`,
    });
    setBusy(false);
    if (answer === undefined) {
      if (decision.final) throw new Error("Could not save the decision");
      return;
    }
    const next = nextWaiting(queue, request.id);
    navigate(next ? purchasePath({ id: next }) : way.back, { state: way.state });
  };

  return (
    <PageBody width="full">
      <ScreenHeader
        back={{ to: way.back, label: "Approvals" }}
        title={purchase.data?.title}
        actions={<HeaderActions step={way.state && recordSteps(steps, purchasePath, way.state)} />}
      />
      <RecordState
        query={purchase}
        aside
        sections={1}
        missing={{ title: "No such request", description: "It was withdrawn, or the link is not right.", action: { label: "Back to approvals", onClick: () => navigate(way.back) } }}
      >
        {(request) => {
          const total = totalOf(request);
          const after = request.left - total;
          const place = CENTRES.find((option) => option.value === request.centre)?.label;
          return (
            <RecordPage
              title={request.title}
              media={request.pays ? <Receipt /> : <FileText />}
              state={stateOf(request)}
              line={`${request.who} · ${place ?? request.centre}`}
              notice={!request.decided && after < 0 ? `${money(-after)} over what is left of the budget: refuse it, or move budget first.` : undefined}
              aside={
                <>
                  <FactsGroup title="Request">
                    <FactRow label="Supplier">{request.supplier}</FactRow>
                    <FactRow label="Reference">{request.id}</FactRow>
                    <FactRow label="Came in">{ago(request.since)}</FactRow>
                    {request.due ? <FactRow label="Answer by">{dayMonth(request.due)}</FactRow> : null}
                  </FactsGroup>
                  <FactsGroup title="Budget this quarter">
                    <FactRow label="Left now">{money(request.left)}</FactRow>
                    <FactRow label="Left after">{money(after)}</FactRow>
                  </FactsGroup>
                </>
              }
              history={<ActivityTimeline label={`History of ${request.id}`} events={historyOf(request)} />}
            >
              <RecordSection title={request.pays ? "Invoice" : "Order"} flush>
                <RecordRows
                  rows={[
                    ...request.lines.map((line) => ({ id: line.id, label: line.what, value: money(line.amount) })),
                    { id: "total", label: <span className="font-medium">Total</span>, value: <span className="font-medium text-ink">{money(total)}</span> },
                  ]}
                />
                {!request.decided ? (
                  <div className="border-t border-hairline px-4 py-3">
                    <DecisionActs key={request.id} decisions={decisionsOf(request).filter((decision) => after >= 0 || !decision.final).map((decision) => ({ ...decision, question: `${decision.label} ${money(totalOf(request))} to ${request.supplier}?` }))} disabled={busy} onDecide={(decision) => decide(request, decision)} />
                  </div>
                ) : null}
              </RecordSection>
            </RecordPage>
          );
        }}
      </RecordState>
    </PageBody>
  );
}
