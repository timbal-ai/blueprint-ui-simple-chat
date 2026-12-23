import { BlockHeader } from "@/house/layout/block-header";
import { StatusBadge } from "@/house/state/status-badge";
import { FileText } from "@/house/icons";
import { Meter } from "@/house/figures/marks";
import { money, num } from "@/house/format";
import { useState } from "react";
import { RadioGroup } from "@/stacks/ui/radio-group";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { Distribution, StartLayout } from "./start-layout";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Frame } from "./frame";
import { useAction, type Action, type Choice } from "./model";

export interface LimitReachedProps {
  blocked: string;
  limits: readonly (Choice & { used: number; maximum: number })[];
  /** Open a recovery path, never purchase or delete from this notice. */
  choices: readonly (Choice & { onOpen: Action; detail?: string; packs?: { units: number; cents: number; detail?: string }[] })[];
  recovery?: {
    title: string;
    payment: string;
    queued: string[];
    usage: { label: string; value: number }[];
    daily: number[];
    days: number;
    renewal: string;
    onPurchase: (id: string, units: number) => void | Promise<void>;
  };
}

export function LimitReached({ blocked, limits, choices, recovery }: LimitReachedProps) {
  const say = words.work.access.limits;
  const { busy, run, confirm } = useAction();
  const t = words.work.access.start;
  const [id, choose] = useState(choices[0]?.id);
  const [index, pick] = useState(0);
  const option = choices.find((x) => x.id === id) ?? choices[0];
  const pack = option?.packs?.[index];
  const main = limits[0];
  if (recovery && main && option)
    return (
      <StartLayout
        side={
          <>
            <p className="text-heading font-medium">{t.paused}</p>
            {recovery.queued.map((q) => (
              <p className="flex items-center gap-2" key={q}>
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-card">
                  <FileText aria-hidden />
                </span>
                {q}
              </p>
            ))}
            <p className="text-xs text-ink-secondary">{words.work.access.finish.resume}</p>
            <div className="grid gap-2 border-y border-hairline py-4 text-xs">
              {t.daily} · {num(recovery.daily.length)} / {num(recovery.days)}
              <div className="flex h-14 items-end gap-0.5" aria-hidden>
                {Array.from({ length: recovery.days }, (_, i) => (
                  <span
                    key={i}
                    className={i < recovery.daily.length ? "flex-1 rounded-sm bg-ink-secondary" : "h-full flex-1 rounded-sm bg-fill"}
                    style={
                      i < recovery.daily.length
                        ? { height: `${(100 * recovery.daily[i]) / Math.max(1, ...recovery.daily)}%` }
                        : undefined
                    }
                  />
                ))}
              </div>
              {recovery.renewal}
            </div>
            <p>{say.title}</p>
            {limits.slice(1).map((x) => (
              <div className="grid gap-2 text-xs" key={x.id}>
                <p className="flex justify-between">
                  {x.label}
                  <span>
                    {num(x.used)} / {num(x.maximum)}
                  </span>
                </p>
                <Meter className="w-full" value={x.used / (x.maximum || 1)} />
              </div>
            ))}
          </>
        }
      >
        <BlockHeader
          title={<span className="text-2xl">{recovery.title}</span>}
          state={<StatusBadge tone="warning">{say.full}</StatusBadge>}
          line={<span className="mt-1 block text-sm">{blocked}</span>}
        />
        <div className="grid gap-3">
          <p className="flex justify-between">
            <span className="text-body text-ink-secondary">
              {main.label} · <span className="text-figure font-medium text-ink tabular-nums">{num(main.used)}</span> /{" "}
              {num(main.maximum)}
            </span>
            {pack && <span className="text-brand-ink">+{num(pack.units)}</span>}
          </p>
          <Distribution extra={pack?.units} values={recovery.usage.map((x) => x.value)} total={main.maximum + (pack?.units ?? 0)} />
          <p className="text-xs text-ink-secondary">{recovery.usage.map((x) => `${x.label} ${num(x.value)}`).join(" · ")}</p>
        </div>
        <RadioGroup
          layout="cards"
          aria-label={t.alternatives}
          value={option.id}
          onValueChange={(v) => {
            choose(v);
            pick(0);
          }}
          options={choices.map((x) => {
            const p = x.packs?.[x === option ? index : 0];
            return { value: x.id, label: x.label, description: p?.detail ?? x.detail, meta: money((p?.cents ?? 0) / 100, true) };
          })}
        />
        {option.packs && option.packs.length > 1 && (
          <div className="flex flex-wrap items-center gap-3">
            {t.packs}
            <SegmentedControl
              aria-label={t.packs}
              options={option.packs.map((p, i) => ({ value: String(i), label: num(p.units) }))}
              value={String(index)}
              onValueChange={(v) => pick(Number(v))}
            />
          </div>
        )}
        <div className="flex flex-wrap items-center gap-3">
          {pack ? (
            <>
              <ConfirmButton
                act={`${option.label} · ${money(pack.cents / 100, true)}`}
                title={`${option.label}?`}
                description={`${num(pack.units)} · ${recovery.payment} · ${t.cost}: ${money(pack.cents / 100, true)}`}
                onConfirm={() => confirm(() => recovery.onPurchase(option.id, pack.units))}
              />
              {recovery.payment}
            </>
          ) : (
            <Button disabled={busy} onClick={() => void run(option.onOpen)}>
              {option.label}
            </Button>
          )}
        </div>
      </StartLayout>
    );
  return (
    <Frame title={say.title} detail={blocked}>
      {limits.map(({ id, label, used, maximum }) => (
        <div key={id} className="grid gap-1.5">
          <div className="flex flex-wrap justify-between gap-1">
            <p className="font-medium">{label}</p>
            <span className="tabular-nums">
              {num(used)} / {num(maximum)}
            </span>
          </div>
          <Meter className="w-full" value={maximum > 0 ? used / maximum : 1} />
          {used >= maximum ? (
            <p className="text-xs text-destructive">{say.full}</p>
          ) : (
            <p className="text-xs text-ink-secondary">
              {say.available} · {num(maximum - used)}
            </p>
          )}
        </div>
      ))}
      <div className="flex flex-wrap gap-2">
        {choices.map(({ id, label, onOpen }, index) => (
          <Button variant={index ? "outline" : "primary"} key={id} disabled={busy} onClick={() => void run(onOpen)}>
            {label}
          </Button>
        ))}
      </div>
    </Frame>
  );
}
