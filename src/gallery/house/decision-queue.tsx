import { useState } from "react";

import { dayMonth, money, num } from "@/house/format";
import { DecisionQueue, type Decision } from "@/house/record/decision-queue";
import { SheetFacts, SheetFigures, SheetLines, SheetSection } from "@/house/record/record-detail";
import { toast } from "@/house/controls/toast";

import { REQUESTS, type Request } from "./decision-queue-data";

const LEAVE: Decision[] = [
  { id: "refuse", label: "Refuse", done: "Refused" },
  { id: "approve", label: "Approve", done: "Approved", primary: true },
];
const ADVANCE: Decision[] = [
  { id: "refuse", label: "Refuse", done: "Refused" },
  { id: "pay", label: "Pay the advance", done: "Paid", primary: true, final: true },
];

/**
 * Requests from two depots, as a page works them: the oldest first (one
 * past the day it was due), the expanded request with who else is
 * away and what the depot keeps on its rota. Approving opens the next; an
 * advance on pay asks first, the rest offer Undo.
 */
export default function DecisionQueueSample() {
  const [requests, setRequests] = useState(REQUESTS);
  const [openId, setOpenId] = useState<string | null>(REQUESTS[0].id);

  const decide = (request: Request, decision: Decision) => {
    const put = (next: Request) => setRequests((current) => current.map((item) => (item.id === next.id ? next : item)));
    put({ ...request, decided: decision.id });
    if (decision.final) toast.success(`${money(request.amount ?? 0)} paid to ${request.who}`);
    else toast(`${request.id} ${decision.done.toLowerCase()}`, { action: { label: "Undo", onClick: () => put(request) } });
  };

  return (
    <DecisionQueue
      label="Requests"
      className="mx-auto w-full max-w-2xl"
      items={requests}
      openId={openId}
      onOpenChange={setOpenId}
      decisions={(request) => (request.kind === "advance" ? ADVANCE : LEAVE)}
      onDecide={decide}
      detail={(request) => {
        const after = request.onRota - 1 - request.awayToo.length;
        return {
          children:
            request.kind === "advance" ? (
              <SheetSection title="Advance">
                <SheetFigures items={[{ label: "Amount", value: money(request.amount ?? 0) }]} />
                <SheetFacts items={[{ label: "Paid with", value: "December pay" }, { label: "Depot", value: request.depot }]} />
              </SheetSection>
            ) : (
              <>
                <SheetFigures
                  items={[
                    { label: "Days", value: num(request.days) },
                    { label: "Left after", value: num((request.left ?? 0) - (request.days ?? 0)) },
                    { label: "Depot keeps", value: `${num(after)} of ${num(request.onRota)}`, hint: `Minimum ${num(request.minimum)}`, tone: after < request.minimum ? "danger" : undefined },
                  ]}
                />
                <SheetSection title="Away those days">
                  {request.awayToo.length > 0 ? (
                    <SheetLines lines={request.awayToo.map((person) => ({ id: person.name, label: person.name, value: person.dates }))} />
                  ) : (
                    <p className="text-sm text-ink-tertiary">Nobody else at {request.depot}.</p>
                  )}
                </SheetSection>
                <SheetSection title="Request">
                  <SheetFacts
                    items={[
                      { label: "From", value: dayMonth(request.from) },
                      { label: "To", value: dayMonth(request.to) },
                      { label: "Depot", value: request.depot },
                    ]}
                  />
                </SheetSection>
              </>
            ),
        };
      }}
    />
  );
}
