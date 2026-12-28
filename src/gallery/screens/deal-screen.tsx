import { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

import { AmountInput } from "@/house/controls/amount-input";
import { Select } from "@/house/controls/select";
import { save } from "@/house/confirm/save";
import { dayMonth, minorCurrency } from "@/house/format";
import { FactRow, FactsGroup } from "@/house/record/record-fields";
import { RecordPage, RecordRows, RecordSection, RecordState } from "@/house/record/record-page";
import { StateMark } from "@/house/state/state-mark";
import { dealTotal, type SalesDeal } from "@/house/list/sales-model";
import { HeaderActions } from "@/house/menu/header-actions";
import { apiSend } from "@/lib/api/request";
import { useApiQuery } from "@/lib/api/use-api-query";
import { useRecordReturn } from "@/lib/list-return";
import { PageBody } from "@/shell/page-body";
import { ScreenHeader } from "@/shell/screen-header";
import { Input } from "@/stacks/ui/input";

import { OWNERS, SALES_PATH, STAGES } from "./sales-data";

const PATH = "/api/gallery/deals";

/**
 * The page a deal's card opens.
 *
 * @job Decide the next move on one deal.
 * @see Its stage and what puts it in doubt.
 * @act Move it to its next stage.
 */
export default function DealScreen() {
  const { id = "OP-584" } = useParams();
  const navigate = useNavigate();
  const way = useRecordReturn(SALES_PATH);
  const deal = useApiQuery<SalesDeal>(`${PATH}/${encodeURIComponent(id)}`);
  const next = STAGES[STAGES.findIndex((stage) => stage.id === deal.data?.stage) + 1];
  const move = (from: SalesDeal, stage: string) =>
    void save({
      send: () => apiSend(`${PATH}/${encodeURIComponent(from.id)}`, "PATCH", { stage }),
      undo: () => apiSend(`${PATH}/${encodeURIComponent(from.id)}`, "PATCH", { stage: from.stage }),
      refresh: deal.refresh,
      done: `Moved to ${STAGES.find((item) => item.id === stage)?.label}`,
    });

  return (
    <PageBody width="full">
      <ScreenHeader
        back={{ to: way.back, label: "Sales" }}
        title={deal.data?.company}
        actions={deal.data && next ? <HeaderActions acts={[{ id: "next", label: `Move to ${next.label}`, primary: true, onSelect: () => move(deal.data!, next.id) }]} /> : undefined}
      />
      <RecordState query={deal} aside sections={1} missing={{ title: "No such deal", description: "It may have been removed.", action: { label: "Back to sales", onClick: () => navigate(way.back) } }}>
        {(row) => (
          <RecordPage
            title={row.company}
            line={row.name}
            state={<StateMark tone="neutral" progress="partial">{STAGES.find((stage) => stage.id === row.stage)?.label}</StateMark>}
            notice={row.signal?.label}
            aside={
              <FactsGroup title="Deal">
                <FactRow label="Owner">{row.owner}</FactRow>
                <FactRow label="Close">{dayMonth(row.close)}</FactRow>
              </FactsGroup>
            }
          >
            <RecordSection title="Value">
              <RecordRows rows={[{ id: row.id, label: row.name, detail: row.id, value: dealTotal([row]) }]} />
            </RecordSection>
          </RecordPage>
        )}
      </RecordState>
    </PageBody>
  );
}

/**
 * Where the board's «+» goes: the stage comes in the address.
 *
 * @job Put a new deal on the board.
 * @see The stage it starts in.
 * @act Name the customer and create it.
 */
export function NewDealScreen() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const asked = params.get("stage");
  const [draft, edit] = useState({ company: "", name: "", owner: OWNERS[0], amount: null as number | null, stage: STAGES.some((stage) => stage.id === asked) ? asked! : STAGES[0].id });
  const ready = Boolean(draft.company.trim() && draft.name.trim() && draft.amount && draft.amount > 0);
  const create = async () => {
    const made = await save({
      send: () => apiSend<SalesDeal>(PATH, "POST", { ...draft, amount: Math.round((draft.amount ?? 0) * minorCurrency().unit) }),
      done: "Deal created",
    });
    if (made) navigate(`${SALES_PATH}/${made.id}`, { replace: true });
  };
  return (
    <PageBody width="form">
      <ScreenHeader
        back={{ to: SALES_PATH, label: "Sales" }}
        title="New deal"
        actions={<HeaderActions acts={[{ id: "create", label: "Create deal", primary: true, disabled: !ready, onSelect: () => void create() }]} />}
      />
      <RecordSection title="Deal">
        <div className="grid gap-4 p-4">
          <Input label="Customer" value={draft.company} onValueChange={(company) => edit({ ...draft, company })} />
          <Input label="What they buy" value={draft.name} onValueChange={(name) => edit({ ...draft, name })} />
          <AmountInput label="Value" value={draft.amount} onValueChange={(amount) => edit({ ...draft, amount })} />
          <Select label="Stage" options={STAGES.map((stage) => ({ value: stage.id, label: stage.label }))} value={draft.stage} onValueChange={(stage) => edit({ ...draft, stage })} />
          <Select label="Owner" options={OWNERS.map((value) => ({ value, label: value }))} value={draft.owner} onValueChange={(owner) => edit({ ...draft, owner })} />
        </div>
      </RecordSection>
    </PageBody>
  );
}
