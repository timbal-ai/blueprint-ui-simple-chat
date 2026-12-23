import { BlockHeader } from "@/house/layout/block-header";
import { GlyphButton } from "@/house/controls/glyph-button";
import { Refresh, Gauge, History, Layers, MessageSquare, Receipt, Scale, Send, Sliders, Route } from "@/house/icons";
import { useState, useId, useEffect } from "react";
import { ChartWash } from "@/house/charts/chart-fill";
import { chartColor } from "@/house/charts/chart-math";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { Slider } from "@/house/controls/slider";
import { toast } from "@/house/controls/toast";
import { num, pct, clock, compact, dayMonth, minorCurrency, LOCALE } from "@/house/format";
import { words } from "@/house/locale";
import { config } from "@/app/config";
import { Button } from "@/stacks/ui/button";
import { RadioGroup } from "@/stacks/ui/radio-group";
import { cn } from "@/lib/utils";
import { forecast, ratio } from "./analysis";
import { Figure, type FigureProps } from "./figure";
import { groupAllowances, usageCharges, type UsageModel, type Reply, type Allocation } from "./usage-model";

export interface AiUsageProps extends FigureProps {
  subtitle: string;
  plan: string;
  upgrade?: { description: string; onConfirm: () => void | Promise<void> };
  models: readonly UsageModel[];
  selected: string;
  onModel: (id: string) => void | Promise<void>;
  resetsAt: string;
  allocations: readonly Allocation[];
  elapsed: number;
  days: number;
  budget: number;
  currency?: string;
  alert: number;
  onAlert: (threshold: number) => void | Promise<void>;
  activity: readonly { kind?: "limit" | "model" | "report"; label: string; actor: string; date: string }[];
  comparison: {
    agent: string;
    prompt: string;
    replies: readonly Reply[];
    preferred: string;
    onPrefer: (id: string) => void | Promise<void>;
  };
}

function Track({ values, limit, mark }: { values: number[]; limit: number; mark?: number }) {
  const wash = useId();
  const scale = Math.max(
    1,
    limit,
    values.reduce((a, b) => a + b, 0),
  );
  return (
    <svg aria-hidden className="h-2.5 w-full overflow-visible rounded-full bg-fill">
      {values.map((v, i) => (
        <g key={i}>
          <defs>
            <ChartWash id={`${wash}-${i}`} across color={chartColor(i)} from={1} to={0.7} />
          </defs>
          <rect
            x={`${(values.slice(0, i).reduce((a, b) => a + b, 0) * 100) / scale}%`}
            width={`${(100 * v) / scale}%`}
            height="100%"
            rx={3}
            fill={`url(#${wash}-${i})`}
          />
        </g>
      ))}
      {mark !== undefined && (
        <line x1={`${(mark * 100) / scale}%`} x2={`${(mark * 100) / scale}%`} y1={-3} y2={13} stroke="var(--ink)" />
      )}
    </svg>
  );
}

function ResetClock({ at }: { at: string }) {
  const [now, tick] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <span>
      {words.work.usage.ai.reset} {clock(Date.parse(at) - now)}
    </span>
  );
}

function Replies({ comparison, models, currency }: Pick<AiUsageProps, "comparison" | "models" | "currency">) {
  const { ai: t, common } = words.work.usage;
  const [progress, set] = useState(() =>
    typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? Infinity : 0,
  );
  const [busy, wait] = useState(false);
  const { replies, preferred, onPrefer } = comparison;
  const running = replies.some((r) => r.elapsedMs > progress);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(
      () => set((n) => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? Infinity : n + 60)),
      60,
    );
    return () => clearInterval(timer);
  }, [running]);
  const price = new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency: currency ?? config.currency,
    maximumFractionDigits: 6,
  });
  async function prefer(id: string, undo = false) {
    wait(true);
    try {
      await onPrefer(id);
      if (!undo) toast.success(common.saved, { action: { label: common.undo, onClick: () => void prefer(preferred, true) } });
    } catch {
      toast.error(words.confirm.failed);
    } finally {
      wait(false);
    }
  }
  return (
    <Figure
      section
      className="flex flex-col [&>div:last-child]:flex-1"
      mark={<Scale />}
      label={`${t.compare} · ${comparison.agent}`}
      action={
        <GlyphButton label={running ? t.running : t.rerun} disabled={running || !replies.length} onClick={() => set(0)}>
          <Refresh />
        </GlyphButton>
      }
    >
      <p className="rounded-xl bg-surface-sunken p-3 text-sm">{comparison.prompt}</p>
      <div className="grid gap-3">
        {replies.length
          ? replies.map((r) => {
              const fraction = Math.min(1, progress / Math.max(1, r.elapsedMs));
              const chosen = preferred === r.model;
              return (
                <div className="flex flex-col gap-3 rounded-xl bg-surface-sunken p-3" key={r.model}>
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="text-sm font-medium">{models.find((m) => m.id === r.model)?.label}</span>
                    <Button
                      className="min-h-11"
                      size="sm"
                      variant="outline"
                      disabled={chosen || fraction < 1 || busy}
                      onClick={() => void prefer(r.model)}
                    >
                      {chosen ? t.preferred : t.prefer}
                    </Button>
                  </div>
                  <p className="min-h-10 text-sm">
                    {Array.from(r.answer)
                      .slice(0, Math.ceil(fraction * Array.from(r.answer).length))
                      .join("")}
                  </p>
                  <p className="mt-auto text-xs text-ink-secondary">
                    {num(r.tokens * fraction)} {t.tokens} · {num((r.tokens * 1000) / r.elapsedMs)} {t.speed} ·{" "}
                    {num((r.elapsedMs * fraction) / 1000, 1)} {t.seconds} · {price.format((r.micros * fraction) / 1e6)}
                  </p>
                </div>
              );
            })
          : common.none}
      </div>
    </Figure>
  );
}

export function AiUsageDashboard(props: AiUsageProps) {
  const { models, allocations, selected, onModel, budget, days, elapsed, upgrade, alert, onAlert } = props;
  const { ai: t, common, budget: b, reports: r } = words.work.usage;
  const [scope, group] = useState("agent");
  const [view, show] = useState("agent");
  const [busy, wait] = useState(false);
  const [draft, edit] = useState<number>();
  const threshold = draft ?? alert;
  const wash = useId();
  const model = models.find((m) => m.id === selected) ?? models[0];
  const { format } = minorCurrency(props.currency);
  const { agents, byModel, totals, total } = usageCharges(allocations, models);
  const costs = view === "agent" ? agents : byModel;
  const quotas = groupAllowances(allocations, scope === "team");
  const used = quotas.reduce((a, q) => a + q.used, 0),
    limit = quotas.reduce((a, q) => a + q.limit, 0);
  const estimate = forecast(total, elapsed, days),
    tokens = forecast(used, elapsed, days);
  const remaining = model ? Math.max(0, model.allowance - model.used) : 0;
  const options = [
    { label: t.agent, value: "agent" },
    { label: t.team, value: "team" },
    { label: t.model, value: "model" },
  ];
  async function change<T>(commit: (v: T) => void | Promise<void>, before: T, after: T, undo = false) {
    wait(true);
    try {
      await commit(after);
      if (!undo)
        toast.success(common.saved, { action: { label: common.undo, onClick: () => void change(commit, after, before, true) } });
      return true;
    } catch {
      toast.error(words.confirm.failed);
      return false;
    } finally {
      wait(false);
    }
  }
  return (
    <section className={cn("@container w-full min-w-0 space-y-4 text-body text-ink tabular-nums", props.className)}>
      <BlockHeader
        title={props.label}
        line={props.subtitle}
        aside={
          <p className="text-ink-secondary">
            <span className="text-2xl font-medium text-ink">{format(total)}</span> / {format(budget)}
          </p>
        }
      />
      <div className="grid items-stretch gap-4 @4xl:grid-cols-2">
        <Figure section className="flex flex-col [&>div:last-child]:mt-auto" mark={<MessageSquare />} label={t.messages}>
          {model ? (
            <>
              <div className="flex flex-wrap items-center gap-4">
                <div className="relative grid size-24 place-items-center">
                  <svg aria-hidden viewBox="0 0 100 100" className="absolute inset-0 -rotate-90">
                    <defs>
                      <ChartWash id={wash} from={1} to={0.5} />
                    </defs>
                    <circle cx={50} cy={50} r={45} strokeWidth={8} fill="none" stroke="var(--border)" />
                    <circle
                      cx={50}
                      cy={50}
                      r={45}
                      strokeWidth={8}
                      fill="none"
                      stroke={`url(#${wash})`}
                      strokeLinecap="round"
                      pathLength={100}
                      strokeDasharray={`${100 * (ratio(remaining, model.allowance) ?? 0)} 100`}
                    />
                  </svg>
                  <p className="text-center text-xs">
                    <span className="block text-2xl font-medium">{num(remaining)}</span>
                    {t.left}
                  </p>
                </div>
                <div className="min-w-0 flex-1 space-y-1 text-xs">
                  <p className="text-body text-ink-secondary">
                    {num(model.used)} / {num(model.allowance)}
                  </p>
                  <p>{model.label}</p>
                  <ResetClock at={props.resetsAt} />
                </div>
              </div>
              <RadioGroup
                aria-label={t.model}
                layout="cards"
                value={model.id}
                disabled={busy}
                options={models.map((m) => ({
                  value: m.id,
                  label: (
                    <span className="inline-flex items-center gap-2 text-sm font-medium">
                      <span aria-hidden className="grid size-6 place-items-center rounded-lg bg-fill text-xs">
                        {m.label.charAt(0)}
                      </span>
                      {m.label}
                    </span>
                  ),
                  description: m.description,
                  meta: `${num(Math.max(0, m.allowance - m.used))} ${t.left}`,
                }))}
                onValueChange={(id) => void change(onModel, model.id, id)}
              />
              <div className="flex flex-wrap items-center justify-between gap-2 max-sm:[&_button]:min-h-11">
                {props.plan}
                {upgrade && <ConfirmButton act={t.upgrade} title={upgrade.description} onConfirm={upgrade.onConfirm} />}
              </div>
            </>
          ) : (
            common.none
          )}
        </Figure>
        <Figure
          section
          className="flex flex-col [&>div:last-child]:mt-auto"
          mark={<Layers />}
          label={t.budget}
          action={
            <SegmentedControl
              size="sm"
              className="max-sm:h-13 max-sm:*:min-h-11"
              aria-label={t.budget}
              value={scope}
              onValueChange={group}
              options={options.slice(0, 2)}
            />
          }
        >
          <p className="text-xs text-ink-secondary">
            {t.elapsed} · {num(elapsed)} / {num(days)}
          </p>
          <p className="text-ink-secondary">
            <span className="text-2xl font-medium text-ink">{compact(used)}</span> / {compact(limit)} · {pct(ratio(used, limit))}
          </p>
          <Track values={quotas.map((q) => q.used)} limit={limit} mark={(limit * threshold) / 100} />
          <p className="text-xs text-ink-secondary">
            {b.forecast} · {compact(tokens)} {t.tokens}
          </p>
          {quotas.map((q) => (
            <div key={q.label} className="space-y-2">
              <div className="flex flex-wrap justify-between gap-1 text-xs">
                <span className="text-sm font-medium">{q.label}</span>
                <span>
                  {compact(q.used)} / {compact(q.limit)} · {pct(ratio(q.used, q.limit))}
                </span>
              </div>
              <Track values={[q.used]} limit={q.limit} mark={(q.limit * threshold) / 100} />
            </div>
          ))}
          <div className="space-y-2 rounded-xl bg-surface-sunken p-3">
            <p className="flex flex-wrap justify-between gap-1 text-xs">
              {t.alert} {pct(threshold / 100)}
              <span>
                {num(quotas.filter((q) => q.used >= (q.limit * threshold) / 100).length)} {t.above}
              </span>
            </p>
            <Slider
              aria-label={t.alert}
              value={[threshold]}
              min={5}
              max={100}
              step={5}
              formatValue={(n) => pct(n / 100)}
              onValueChange={([n]) => edit(n)}
              disabled={busy}
            />
            {threshold !== alert && (
              <Button
                variant="outline"
                className="min-h-11"
                disabled={busy}
                onClick={async () => {
                  if (await change(onAlert, alert, threshold)) edit(undefined);
                }}
              >
                {common.save}
              </Button>
            )}
          </div>
        </Figure>
        <Figure section mark={<Receipt />} label={t.spend}>
          <p className="text-xs text-ink-secondary">
            {b.forecast} · {estimate === null ? num(null) : format(estimate)}
          </p>
          <div className="flex flex-wrap items-baseline justify-between gap-1">
            <span className="text-2xl font-medium">{format(total)}</span>
            <span className="text-xs text-ink-secondary">
              {total > budget ? b.over : r.remaining} · {format(Math.abs(budget - total))}
            </span>
          </div>
          <Track values={totals} limit={budget} mark={budget} />
          <div className="flex flex-wrap gap-2 text-xs">
            {models.map((m, i) => (
              <span key={m.id}>
                <i className="mr-1 inline-block size-2 rounded-full" style={{ background: chartColor(i) }} />
                {m.label} {format(totals[i])}
              </span>
            ))}
          </div>
          <div className="flex justify-between border-t border-hairline pt-4">
            <SegmentedControl
              className="max-sm:h-13 max-sm:*:min-h-11"
              aria-label={t.spend}
              value={view}
              onValueChange={show}
              options={[options[0], options[2]]}
            />
          </div>
          {costs.map((row) => (
            <div key={row.label} className="space-y-2 pt-2">
              <p className="flex justify-between gap-2">
                <span className="text-sm font-medium">{row.label}</span>
                <span>{format(row.values.reduce((a, b) => a + b, 0))}</span>
              </p>
              <Track values={row.values} limit={total} />
            </div>
          ))}
        </Figure>
        <Replies {...props} />
        <Figure section className="@4xl:col-span-2" mark={<History />} label={t.activity}>
          {props.activity.length
            ? props.activity.map((entry, i) => {
                const Icon = entry.kind ? { limit: Sliders, model: Route, report: Send }[entry.kind] : Gauge;
                return (
                  <div className="flex items-start gap-3" key={i}>
                    <Icon aria-hidden className="mt-0.5 size-4 shrink-0 text-ink-secondary" />
                    <div>
                      <p className="text-sm font-medium">{entry.label}</p>
                      <p className="text-xs text-ink-secondary">
                        {entry.actor} · {dayMonth(entry.date)}
                      </p>
                    </div>
                  </div>
                );
              })
            : common.none}
        </Figure>
      </div>
    </section>
  );
}
