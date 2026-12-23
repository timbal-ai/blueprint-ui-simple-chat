import { StatusBadge } from "@/house/state/status-badge";
import { GlyphButton } from "@/house/controls/glyph-button";
import { ReliabilityBlock } from "./marks";
import { CopySheets, Calendar, Refresh } from "@/house/icons";
import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { dateProblem, deliveryTracks } from "./repair";
import { Button } from "@/stacks/ui/button";
import { dateTime, num } from "@/house/format";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import "@/styles/reliability-actions.css";
import { commit } from "./commit";
import {
  parseStamp,
  previewEvents,
  type DateOrder,
  type RepairedStamp,
  type Retention,
  type StreamEvent,
  type VendorStamp,
} from "./repair";

export type { DateOrder, RepairedStamp, Retention, StreamEvent, VendorStamp } from "./repair";
export type RulePreviewProps = { label: string; className?: string; note?: string } & (
  | {
      kind: "events";
      enabled?: Retention;
      enabledAt?: string;
      events: readonly StreamEvent[];
      onEnable: (rule: Retention) => void | Promise<void>;
    }
  | {
      kind: "dates";
      initialOrder?: DateOrder;
      imported?: number;
      onReset?: () => void;
      rows: readonly VendorStamp[];
      onImport: (valid: RepairedStamp[], order: DateOrder) => void | Promise<void>;
    }
);

export function RulePreview(props: RulePreviewProps) {
  const [retain, choose] = useState<Retention | "off">("off");
  const [order, setOrder] = useState<DateOrder>(props.kind === "dates" ? (props.initialOrder ?? "dmy") : "dmy");
  const { label, className, note } = props;
  const { events: e, dates: t, empty, inspection: w, result } = words.work.reliability;

  if (props.kind === "events") {
    const choice = props.enabled ?? retain;
    const events = previewEvents(props.events, choice);
    const keys = [...new Set(events.map((row) => row.key))];
    const count = events.filter((row) => !row.keep).length;
    const collision = events.some(
      (event, i) => i > 0 && Date.parse(events[i - 1].at) === Date.parse(event.at) && events[i - 1].key !== event.key,
    );
    const start = events.length ? Date.parse(events[0].at) : 0;
    const duration = events.length ? Math.max(1, Date.parse(events.at(-1)!.at) - start) : 1;
    const tracks = deliveryTracks(events, duration);
    const metrics = [
      [w.received, events.length, `${num(keys.length)} ${w.distinct}`],
      [w.passed, events.length - count, e[choice === "off" ? "keep" : choice]],
      [e.drop, count, `${num(count)} / ${num(events.length)}`],
    ] as const;
    return (
      <ReliabilityBlock
        title={label}
        mark={<CopySheets />}
        state={<StatusBadge tone={props.enabled ? "success" : "neutral"}>{props.enabled ? w.enabled : w.ready}</StatusBadge>}
        className={className}
        line={note}
      >
        {!events.length ? (
          <PanelEmpty>{empty}</PanelEmpty>
        ) : (
          <>
            <section className="space-y-4 rounded-xl border border-hairline bg-surface-sunken p-2 @md:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-heading font-medium">
                  {w.id} · {w.timeAxis}
                </span>
                <SegmentedControl
                  size="sm"
                  aria-label={e.rule}
                  value={choice}
                  onValueChange={(value) => choose(value === "first" || value === "last" ? value : "off")}
                  options={[
                    { value: "off", label: w.off },
                    { value: "first", label: e.first },
                    { value: "last", label: e.last },
                  ].map((item) => ({ ...item, disabled: !!props.enabled }))}
                />
              </div>
              <dl className="grid max-w-2xl grid-cols-3 gap-1 @md:gap-3">
                {metrics.map(([title, value, detail]) => (
                  <div key={title} className="rounded-lg bg-card px-3 py-1.5 text-xs text-ink-secondary @md:py-3">
                    <dt>{title}</dt>
                    <dd className="font-medium tabular-nums text-ink">
                      <span className={title === e.drop ? "text-2xl" : "text-figure"}>{num(value)}</span>
                    </dd>
                    <dd>{detail}</dd>
                  </div>
                ))}
              </dl>
              <div className="divide-y divide-hairline">
                {keys.map((key) => (
                  <div key={key} className="flex items-center gap-5 py-1">
                    <span className="w-12 shrink-0 font-mono text-xs wrap-anywhere @md:w-24">{key}</span>
                    <div className="mr-5 grid flex-1">
                      {events.map((event, i) => {
                        if (event.key !== key) return null;
                        const delta = Date.parse(event.at) - start;
                        return (
                          <div
                            key={event.id}
                            className="relative col-start-1 flex h-14 w-0 flex-col items-center gap-1 text-xs tabular-nums"
                            style={{ left: `${(100 * delta) / duration}%`, gridRowStart: tracks[i] }}
                          >
                            <span className={cn(!event.keep && "text-ink-secondary line-through")}>{num(delta / 1000, 1)}</span>
                            <i
                              className={cn(
                                "size-2.5 rounded-full",
                                event.keep ? "bg-brand" : "border border-dashed border-ink-secondary",
                              )}
                            />
                            <span className="text-ink-secondary">{event.keep ? `#${num(i + 1)}` : e.drop}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
                <div className="mr-5 ml-17 flex h-5 justify-between pt-1 text-xs text-ink-secondary @md:ml-29">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <span key={i} className="relative w-0">
                      <span className="absolute -translate-x-1/2">{num((duration * i) / 4000, 1)}s</span>
                    </span>
                  ))}
                </div>
              </div>
            </section>
            <section className="rounded-xl border border-hairline px-2 py-3 @md:px-4">
              <h3 className="mb-2 text-heading font-medium">
                {w.arrivals} · {num(events.length)}
              </h3>
              <div className="hidden grid-cols-12 gap-2 py-2 text-xs text-ink-secondary @2xl:grid">
                <span>#</span>
                <span className="col-span-2">{w.received}</span>
                <span className="col-span-2">{w.id}</span>
                <span className="col-span-2">{w.record}</span>
                <span className="col-span-2">{w.client}</span>
                <span className="col-span-3 text-right">{w.outcome}</span>
              </div>
              <ol>
                {events.map((row, i) => {
                  const same = events.some((other) => other.key !== row.key && Date.parse(other.at) === Date.parse(row.at));
                  const winner = events.findIndex((other) => other.key === row.key && other.keep);
                  const stamp = new Date(row.at);
                  return (
                    <li
                      key={row.id}
                      className={cn(
                        "-mx-2 grid grid-cols-2 items-center gap-2 rounded-lg p-2 text-body wrap-anywhere tabular-nums @2xl:grid-cols-12",
                        !row.keep && "bg-surface-sunken text-ink-secondary",
                      )}
                    >
                      <span>#{num(i + 1)}</span>
                      <time className="text-right @2xl:col-span-2 @2xl:text-left">
                        {Number.isFinite(stamp.getTime()) ? stamp.toISOString().slice(11, 23) : "—"}
                      </time>
                      <span className={cn("text-sm font-medium @2xl:col-span-2", !row.keep && "line-through")}>{row.key}</span>
                      <span className="text-right font-mono @2xl:col-span-2 @2xl:text-left">{row.record}</span>
                      <span className="@2xl:col-span-2">{row.client}</span>
                      <div className="text-right @2xl:col-span-3">
                        <StatusBadge
                          tone={row.keep ? "success" : "neutral"}
                          progress={row.keep ? "complete" : "none"}
                          className={row.keep ? undefined : "bg-card! ring-1 ring-ink-tertiary"}
                        >
                          {row.keep ? e.keep : e.drop}
                        </StatusBadge>
                        <p className="text-xs text-ink-secondary">
                          {!row.keep ? `${w.duplicate} #${num(winner + 1)}` : same ? w.coincident : null}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-4">
              <span aria-live="polite" className="min-w-0 flex-1 text-ink-secondary">
                {props.enabled
                  ? [e[props.enabled], props.enabledAt && dateTime(props.enabledAt), result.active].filter(Boolean).join(" · ")
                  : choice === "off"
                    ? result.inactive
                    : `${e.drop} · ${num(count)} / ${num(events.length)}${collision ? ` · ${result.collision}` : ""}`}
              </span>
              {props.enabled ? (
                <Button variant="outline" disabled>
                  {w.enabled}
                </Button>
              ) : (
                <ConfirmButton
                  disabled={choice === "off"}
                  act={e.apply}
                  title={e.ask(label)}
                  description={choice === "off" ? w.off : e[choice]}
                  onConfirm={() =>
                    commit(() => {
                      if (choice !== "off") return props.onEnable(choice);
                    })
                  }
                />
              )}
            </div>
          </>
        )}
      </ReliabilityBlock>
    );
  }
  const rows = props.rows.map((row) => ({ ...row, ...parseStamp(row.raw, order) }));
  const valid = rows.flatMap((row) => ("iso" in row ? [row] : []));
  const issues = rows.flatMap((row) => ("problem" in row ? [row] : []));
  return (
    <ReliabilityBlock
      title={label}
      mark={<Calendar />}
      state={
        <StatusBadge tone={props.imported !== undefined ? "success" : issues.length ? "warning" : "neutral"}>
          {props.imported !== undefined ? w.imported : `${w.errors} · ${num(issues.length)}`}
        </StatusBadge>
      }
      className={className}
      line={note}
    >
      {!!rows.length && (
        <p role="status" className="flex flex-wrap items-baseline gap-2 text-ink-secondary">
          {props.imported !== undefined ? (
            <span className="text-2xl font-medium tabular-nums text-ink">
              {w.imported} · {num(props.imported)}
            </span>
          ) : (
            <>
              <span className="text-2xl font-medium tabular-nums text-ink">{num(valid.length)}</span>
              {w.valid} · {num(rows.length)} {result.count}
            </>
          )}
        </p>
      )}
      {!rows.length ? (
        <PanelEmpty>{empty}</PanelEmpty>
      ) : (
        <>
          <section className="space-y-3 rounded-xl border border-hairline p-2 @md:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-heading font-medium">{t.order}</span>
              <SegmentedControl
                size="sm"
                aria-label={t.order}
                value={order}
                options={(["mdy", "dmy", "ymd"] as const).map((value) => ({
                  value,
                  label: t[value],
                  disabled: props.imported !== undefined,
                }))}
                onValueChange={(value) => setOrder(value === "ymd" || value === "mdy" ? value : "dmy")}
              />
            </div>
            <div>
              <div className="flex gap-2 pb-2 text-xs text-ink-secondary">
                <span className="w-8 @md:w-14">{w.row}</span>
                <span className="flex-1">
                  {w.raw} · {{ dmy: "DD/MM/YYYY", mdy: "MM/DD/YYYY", ymd: "YYYY/MM/DD" }[order]}
                </span>
                <span className="flex-1">ISO 8601</span>
              </div>
              {rows.map((row) => (
                <div
                  key={row.id}
                  className={cn(
                    "flex items-center gap-2 rounded-lg py-3 text-xs wrap-anywhere @md:text-body",
                    "problem" in row && "bg-surface-sunken",
                  )}
                >
                  <span className="w-8 text-ink-secondary @md:w-14">{row.id}</span>
                  <span className="flex-1 font-medium @md:text-sm">{row.raw || "—"}</span>
                  {"iso" in row ? (
                    <span className="flex-1 font-mono">{row.iso}</span>
                  ) : (
                    <div className="flex-1">
                      <StatusBadge tone="neutral" progress="none">
                        {t.held}
                      </StatusBadge>
                      <p className="text-xs text-ink-secondary">{dateProblem(row.raw, order, row.problem)}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
          <section className="rounded-xl bg-surface-sunken p-4">
            <h3 className="text-heading font-medium">
              {w.errors} · {num(issues.length)}
            </h3>
            {issues.map((row) => (
              <div
                className="mt-3 flex flex-wrap justify-between gap-2 rounded-lg border border-hairline bg-card p-3 text-xs wrap-anywhere @md:text-body"
                key={row.id}
              >
                <span>
                  {w.row} {row.id} · <span className="font-mono">{row.raw || "—"}</span>
                </span>
                {dateProblem(row.raw, order, row.problem)}
              </div>
            ))}
          </section>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-4">
            <span>
              {w.preserve} · {num(issues.length)}
            </span>
            {props.imported !== undefined && props.onReset && (
              <GlyphButton
                label={words.work.reliability.planner.reset}
                onClick={() => {
                  setOrder(props.initialOrder ?? "dmy");
                  props.onReset?.();
                }}
              >
                <Refresh aria-hidden className="size-4" />
              </GlyphButton>
            )}
            {props.imported !== undefined ? (
              <Button disabled variant="outline">
                {w.imported}
              </Button>
            ) : (
              <ConfirmButton
                disabled={!valid.length}
                act={`${t.apply} · ${num(valid.length)}`}
                title={t.ask(num(valid.length))}
                description={label}
                onConfirm={() => commit(() => props.onImport(valid, order))}
              />
            )}
          </div>
        </>
      )}
    </ReliabilityBlock>
  );
}
