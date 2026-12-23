import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { Select } from "@/house/controls/select";
import { dateTime, num } from "@/house/format";
import { Panel, PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import "@/styles/reliability-actions.css";
import { commit } from "./commit";
import { parseStamp, previewEvents, type DateOrder, type RepairedStamp, type Retention, type StreamEvent, type VendorStamp } from "./repair";

export type { DateOrder, RepairedStamp, Retention, StreamEvent, VendorStamp } from "./repair";
export type RulePreviewProps = { label: string; className?: string } & (
  | { kind: "events"; events: readonly StreamEvent[]; onEnable: (rule: Retention) => void | Promise<void> }
  | { kind: "dates"; rows: readonly VendorStamp[]; onImport: (valid: RepairedStamp[], order: DateOrder) => void | Promise<void> }
);

export function RulePreview(props: RulePreviewProps) {
  const [retain, choose] = useState<Retention>("first");
  const [order, setOrder] = useState<DateOrder>("dmy");
  const { label, className } = props;
  const { events: e, dates: t, empty } = words.work.reliability;
  if (props.kind === "events") {
    const events = previewEvents(props.events, retain);
    const count = events.filter(item => !item.keep).length;
    return (
      <Panel title={label} className={className} bodyClassName="reliability-actions @container gap-4 px-4 pb-4 text-body text-ink">
        <SegmentedControl aria-label={e.rule} value={retain} onValueChange={value => choose(value === "last" ? "last" : "first")}
          options={[{ value: "first", label: e.first }, { value: "last", label: e.last }]} />
        {!events.length ? <PanelEmpty>{empty}</PanelEmpty> : (
          <ol className="grid grid-cols-1 gap-2 @md:grid-cols-3 @2xl:grid-cols-5">
            {events.map(item => (
              <li key={item.id} className={cn("flex items-center justify-between gap-1 border-l-2 pl-2 wrap-anywhere @md:flex-col @md:items-start @md:border-t-2 @md:border-l-0 @md:pt-2 @md:pl-0", item.keep ? "border-brand" : "border-warning")}>
                <span>{item.key}</span>
                <span className="text-xs text-ink-secondary">{dateTime(item.at)}</span>
                <span className={cn("text-xs", !item.keep && "text-warning")}>{item.keep ? e.keep : e.drop}</span>
              </li>
            ))}
          </ol>
        )}
        <div className="flex items-center justify-between gap-2">
          <span>{e.drop} · {num(count)}</span>
          <ConfirmButton disabled={!events.length} act={e.apply} title={e.ask(label)} description={e[retain]} onConfirm={() => commit(() => props.onEnable(retain))} />
        </div>
      </Panel>
    );
  }
  const rows = props.rows.map(row => ({ ...row, ...parseStamp(row.raw, order) }));
  const valid = rows.flatMap(row => "iso" in row ? [row] : []);
  return (
    <Panel title={label} className={className} bodyClassName="reliability-actions @container gap-3 px-4 pb-4 text-body text-ink">
      <div className="w-44">
        <Select aria-label={t.order} value={order} options={(["dmy","mdy","ymd"] as const).map(value => ({ value, label: t[value] }))}
          onValueChange={value => setOrder(value === "ymd" || value === "mdy" ? value : "dmy")} />
      </div>
      {!rows.length && <PanelEmpty>{empty}</PanelEmpty>}
      <ul className="divide-y divide-hairline tabular-nums">
        {rows.map(row => (
          <li key={row.id} className="grid gap-1 py-2 wrap-anywhere @md:grid-cols-2">
            <span className="text-ink-secondary">{row.raw || "—"}</span>
            {"iso" in row ? row.iso : <span className="text-warning">{t[row.problem]}</span>}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span>{t.held} · {num(rows.length - valid.length)}</span>
        <ConfirmButton disabled={!valid.length} act={t.apply} title={t.ask(num(valid.length))} description={label} onConfirm={() => commit(() => props.onImport(valid, order))} />
      </div>
    </Panel>
  );
}
