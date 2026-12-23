import { useState } from "react";
import { Checkbox } from "@/stacks/ui/checkbox";
import { Button } from "@/stacks/ui/button";
import { TimeInput } from "@/stacks/ui/time-input";
import { SettingsRow } from "@/house/controls/settings-row";
import { Select } from "@/house/controls/select";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { Meter } from "@/house/figures/marks";
import { Mail, MessageSquare, Bell, Moon, Inbox, Lock } from "@/house/icons";
import { words } from "@/house/locale";
import { num, weekday, addDays } from "@/house/format";
import { PreferencePanel } from "./preference-panel";
import { type Preferences, usePreferences } from "./preferences";
import { delivery, quietHour, type DeliveryPreferences, type AlertEvent } from "./delivery";
export type { DeliveryPreferences, AlertEvent } from "./delivery";
export interface NotificationSettingsProps extends Preferences<DeliveryPreferences> {
  events: readonly AlertEvent[];
  channels: readonly [{ label: string; detail: string }, { label: string; detail: string }, { label: string; detail: string }];
  hours: readonly number[];
  projects: readonly { label: string; count: number }[];
  zone: string;
  currentHour?: number;
  currentTime?: string;
}
export function NotificationSettings(props: NotificationSettingsProps) {
  const { events, channels, hours, projects, zone } = props,
    s = words.work.access.prefs,
    form = usePreferences(props),
    { data: v, update } = form,
    [i, select] = useState(0);
  const { enabled, bundled, count, totals, held } = delivery(events, v, hours);
  const tabs = [
    { label: s.channels, icon: <Bell /> },
    { label: s.quiet, icon: <Moon /> },
    { label: s.digest, icon: <Inbox /> },
  ];
  const invalid = (v.quiet && (!v.from || !v.until || v.from === v.until)) || (v.digest && !v.at);
  const day = (i: number) => weekday(addDays("2027-01-04", i));
  function toggle(rows: readonly AlertEvent[], j: number, on: boolean) {
    const next = { ...v.channels };
    rows.forEach((e) => {
      if (!e.mandatory || j !== 0) next[e.id] = channels.map((_, k) => (j === k ? on : !!v.channels[e.id]?.[k]));
    });
    const original = props.value.channels;
    const unchanged = events.every((e) => channels.every((_, k) => !!next[e.id]?.[k] === !!original[e.id]?.[k]));
    update({ channels: unchanged ? original : next });
  }
  return (
    <PreferencePanel
      mark={<Bell />}
      title={s.notifications}
      detail={`${words.work.access.guidance.delivery} ${zone}`}
      tabs={tabs}
      index={i}
      select={select}
      form={form}
      invalid={invalid}
      aside={
        <>
          <div className="space-y-3">
            {channels.map((x, j) => (
              <div key={j} className="flex items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-hairline bg-card [&_svg]:size-4">
                  {[<Mail key="mail" />, <Bell key="push" />, <MessageSquare key="chat" />][j]}
                </span>
                <div>
                  <span className="text-sm font-medium">{x.label}</span>
                  <p className="text-xs text-ink-secondary">{j === 2 && !v.connected ? s.disconnect : x.detail}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="space-y-3 rounded-xl border border-hairline bg-card p-3">
            <p>
              <span className="text-2xl font-medium">{num(totals.reduce((a, n) => a + n, 0))}</span> · {s.alerts}
            </p>
            {channels.map((x, j) => (
              <div key={j} className="flex items-center gap-3 text-xs">
                <span className="w-14">{x.label}</span>
                <Meter className="flex-1" value={totals[j] / Math.max(1, ...totals)} />
                {num(totals[j])}
              </div>
            ))}
            {v.quiet && (
              <p className="text-xs">
                {s.held} · {num(held)} → {v.until}
              </p>
            )}
            {v.digest && (
              <p className="text-xs">
                {s.bundle} · {num(count)} → {day(v.day)}
              </p>
            )}
          </div>
        </>
      }
    >
      {i === 0 && (
        <>
          <table className="w-full table-fixed text-start">
            <thead>
              <tr>
                <th className="text-start font-medium">{s.events}</th>
                {channels.map((x, j) => {
                  const rows = events.filter((e) => j !== 0 || !e.mandatory),
                    n = rows.filter((e) => enabled(e, j)).length;
                  return (
                    <th key={j} className="w-11 text-center text-xs font-normal @2xl:w-20">
                      {x.label}
                      <div className="flex min-h-11 items-center justify-center">
                        <Checkbox
                          aria-label={x.label}
                          disabled={!rows.length || (j === 2 && !v.connected)}
                          checked={n === 0 ? false : n === rows.length ? true : "mixed"}
                          onCheckedChange={(on) => toggle(rows, j, on)}
                        />
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            {[...new Set(events.map((e) => e.group))].map((group) => (
              <tbody key={group}>
                <tr>
                  <th colSpan={4} className="bg-surface-sunken px-2 py-1 text-start text-xs font-medium">
                    {group}
                  </th>
                </tr>
                {events
                  .filter((e) => e.group === group)
                  .map((e) => (
                    <tr key={e.id} className="border-b border-hairline hover:bg-fill">
                      <td className="py-1.5">
                        <span className="text-sm font-medium">{e.label}</span>
                        <p className="text-xs text-ink-secondary">
                          {num(e.weekly)} · {bundled.includes(e) ? s.digest : s.week}
                        </p>
                      </td>
                      {channels.map((x, j) => (
                        <td key={j}>
                          <div className="flex min-h-11 items-center justify-center">
                            {e.mandatory && j === 0 ? (
                              <Lock aria-label={s.required} className="size-4" />
                            ) : (
                              <Checkbox
                                className="flex size-11 items-center justify-center"
                                aria-label={`${e.label} · ${x.label}`}
                                checked={enabled(e, j)}
                                disabled={j === 2 && !v.connected}
                                onCheckedChange={(on) => toggle([e], j, on)}
                              />
                            )}
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
              </tbody>
            ))}
          </table>
          <div className="flex flex-wrap items-center justify-between gap-2">
            {channels[2].detail}
            <Button variant="outline" onClick={() => update({ connected: !v.connected })}>
              {v.connected ? s.disconnect : s.connect}
            </Button>
          </div>
        </>
      )}
      {i === 1 && (
        <>
          <SettingsRow
            variant="switch"
            label={s.pause}
            description={`${s.email} ${words.work.access.guidance.quiet}`}
            checked={v.quiet}
            onCheckedChange={(quiet) => update({ quiet })}
          />
          <div className="flex flex-wrap items-end gap-3">
            <TimeInput label={s.from} value={v.from} onValueChange={(from) => update({ from })} disabled={!v.quiet} />
            <TimeInput label={s.until} value={v.until} onValueChange={(until) => update({ until })} disabled={!v.quiet} />
            <SegmentedControl
              aria-label={s.quiet}
              options={[
                { value: "false", label: s.daily },
                { value: "true", label: s.weekdays },
              ]}
              value={String(v.weekdays)}
              onValueChange={(v) => update({ weekdays: v === "true" })}
            />
          </div>
          {v.quiet && invalid && <p role="alert">{s.quietError}</p>}
          <div className="rounded-xl bg-surface-sunken p-4">
            <p className="mb-3 text-xs text-ink-secondary">
              {s.alerts} · {zone} {props.currentTime && `· ${words.time.now} ${props.currentTime}`}
            </p>
            <div className="relative flex h-24 items-end gap-1">
              {props.currentHour !== undefined && (
                <span
                  className="absolute inset-y-0 z-10 border-l-2 border-brand before:absolute before:-left-1 before:size-1.5 before:rounded-full before:bg-brand"
                  style={{ left: `${(100 * props.currentHour) / 24}%` }}
                />
              )}
              {hours.map((n, j) => (
                <span
                  key={j}
                  className="flex h-full flex-1 items-end rounded-sm data-[quiet=true]:opacity-20"
                  data-quiet={v.quiet && quietHour(j, v.from, v.until)}
                  style={{
                    backgroundImage:
                      v.quiet && quietHour(j, v.from, v.until)
                        ? "repeating-linear-gradient(135deg, transparent 0 3px, currentColor 3px 4px)"
                        : undefined,
                  }}
                >
                  <span className="w-full rounded-sm bg-ink" style={{ height: `${Math.max(4, (100 * n) / Math.max(1, ...hours))}%` }} />
                </span>
              ))}
            </div>
            <div className="my-2 grid grid-cols-4 text-xs">
              {["00", "06", "12", "18"].map((x) => (
                <span key={x}>{x}:00</span>
              ))}
            </div>
            <p className="text-xs text-ink-secondary">
              {s.held} · {num(held)} / {num(totals[1] + totals[2])} {channels[1].label} + {channels[2].label} {v.quiet && `→ ${v.until}`}
            </p>
          </div>
          <SettingsRow
            variant="switch"
            label={s.security}
            description={words.work.access.guidance.security}
            checked={v.security}
            onCheckedChange={(security) => update({ security })}
          />
        </>
      )}
      {i === 2 && (
        <div className="grid gap-5 @3xl:grid-cols-2">
          <div className="space-y-3">
            <SettingsRow
              variant="switch"
              label={s.digest}
              description={s.bundle}
              checked={v.digest}
              onCheckedChange={(digest) => update({ digest })}
            />
            <Select
              label={s.weekdays}
              value={String(v.day)}
              disabled={!v.digest}
              options={Array.from({ length: 5 }, (_, i) => ({ label: day(i), value: String(i) }))}
              onValueChange={(v) => update({ day: Number(v) })}
            />
            <TimeInput label={s.send} value={v.at} disabled={!v.digest} onValueChange={(at) => update({ at })} />
            <SettingsRow variant="switch" label={s.skip} description={zone} checked={v.skip} onCheckedChange={(skip) => update({ skip })} />
          </div>
          <div className="space-y-4 rounded-xl bg-surface-sunken p-4">
            <h3 className="text-heading font-medium">
              {s.next} · {v.digest && count >= (v.skip ? 5 : 1) ? `${day(v.day)} ${v.at}` : "—"}
            </h3>
            <p>{channels[0].detail}</p>
            <p className="text-xs text-ink-secondary">{words.work.access.guidance.digest}</p>
            {bundled.map((e) => (
              <p key={e.id}>
                {num(e.weekly)} · {e.label}
              </p>
            ))}
            {!!count && (
              <>
                <p className="text-xs text-ink-secondary">{s.busiest}</p>
                {projects.map((x) => (
                  <div key={x.label} className="flex items-center gap-2">
                    {x.label}
                    <Meter className="ml-auto w-16" value={x.count / Math.max(1, ...projects.map((p) => p.count))} />
                    {num(x.count)}
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      )}
    </PreferencePanel>
  );
}
