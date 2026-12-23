import { useRef, useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { CalendarGrid } from "@/house/controls/calendar-grid";
import { monthStart } from "@/house/controls/calendar-days";
import { Select } from "@/house/controls/select";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { dayMonth, longDay, minutes, monthName, num, today, LOCALE } from "@/house/format";
import { ChevronLeft, ChevronRight, Clock, Video, MapPin, ClockHistory } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import { BlockHeader } from "@/house/layout/block-header";
import { GlyphButton } from "@/house/controls/glyph-button";
import { words } from "@/house/locale";
import { SlotTimes } from "@/house/time/slot-picker";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { confirmWrite } from "./capacity";
import { localClock } from "./schedule";

export interface Invitation {
  start: string;
  duration: number;
  zone: string;
  name: string;
  email: string;
  note: string;
}
export interface BookMeetingProps {
  host: string;
  role: string;
  title: string;
  description: string;
  location: string;
  policy: string;
  hostZone: string;
  zones: readonly string[];
  lengths: readonly number[];
  /** Each start includes the maximum uninterrupted minutes available. */
  slots: readonly { start: string; length: number }[];
  onBook: (invitation: Invitation) => void | Promise<void>;
  onMove?: (previous: Invitation, next: Invitation) => void | Promise<void>;
  onCancel?: (booking: Invitation) => void | Promise<void>;
}
export function BookMeeting({
  host,
  role,
  title,
  description,
  location,
  policy,
  hostZone,
  zones,
  lengths,
  slots,
  onBook,
  onMove,
  onCancel,
}: BookMeetingProps) {
  const t = words.work.planning.invite;
  const c = words.work.planning.calendar;
  const [booked, reserve] = useState<Invitation>();
  const [duration, length] = useState(lengths[0]),
    [zone, changeZone] = useState(zones[0] ?? hostZone);
  const [picked, pick] = useState(""),
    [cursor, move] = useState(""),
    [slot, choose] = useState("");
  const [stage, show] = useState<"time" | "details" | "done" | "cancelled">("time");
  const [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [note, setNote] = useState("");
  const calendar = useRef<HTMLDivElement>(null);
  const clock = localClock(zone);
  const available = slots
    .filter((s) => s.length >= duration)
    .sort((a, b) => Date.parse(a.start) - Date.parse(b.start))
    .map((s) => ({ ...clock(Date.parse(s.start)), start: s.start }));
  const dates = [...new Set(available.map((s) => s.date))];
  const date = dates.includes(picked) ? picked : dates[0];
  const month = monthStart(cursor || date || today());
  const months = [...new Set(dates.map(monthStart))];
  const index = months.indexOf(month);
  const day = available.filter((s) => s.date === date);
  const active = day.find((s) => s.start === slot);
  const late = (m: number) => m < 480 || m + duration > 1080;
  function select(d: string, start = "") {
    pick(d);
    move(d);
    choose(start);
  }
  function turn(by: number) {
    const target = by < 0 ? months.filter((m) => m < month).at(-1) : months.find((m) => m > month);
    const next = dates.find((d) => monthStart(d) === target);
    if (next) select(next);
  }
  function reset() {
    select("");
    show("time");
  }
  const local = new Intl.DateTimeFormat(LOCALE, { hour: "numeric", minute: "2-digit", timeZone: zone });
  const at = (start: string) => local.format(Date.parse(start));
  const end = (start: string) => local.format(Date.parse(start) + duration * 60000);
  const action = booked ? c.move : t.send;
  return (
    <section
      aria-label={title}
      className="@container min-w-0 rounded-(--r-card) bg-card text-body text-ink shadow-(--shadow-surface) max-sm:[&_button]:min-h-11"
    >
      <div className="grid grid-cols-1 @3xl:grid-cols-3">
        <div className="space-y-4 p-5 @3xl:border-r @3xl:border-hairline">
          <BlockHeader
            bare
            mark={<Avatar name={host} />}
            title={title}
            line={
              <>
                <span className="text-sm font-medium text-ink">{host}</span> · {role}
              </>
            }
          />
          <p className="text-sm text-ink-secondary">{description}</p>
          {stage === "time" && (
            <div className="flex flex-col gap-2 text-xs">
              {t.duration}
              <SegmentedControl
                aria-label={t.duration}
                value={String(duration)}
                options={lengths.map((n) => ({ value: String(n), label: minutes(n) }))}
                onValueChange={(v) => {
                  length(+v);
                  reset();
                }}
              />
            </div>
          )}
          <div className="space-y-3 text-body text-ink-secondary [&_p]:flex [&_p]:items-center [&_p]:gap-2 [&_svg]:size-4 [&_svg]:shrink-0">
            <p>
              <Clock aria-hidden />
              {minutes(duration)}
            </p>
            <p>
              <Video aria-hidden />
              {location}
            </p>
            <p>
              <MapPin aria-hidden />
              {hostZone.split("/").at(-1)?.replaceAll("_", " ")}{" "}
              {day[0] && localClock(hostZone)(Date.parse(day[0].start)).offset}
            </p>
            <p>
              <ClockHistory aria-hidden />
              {policy}
            </p>
          </div>
          {booked && stage === "time" && (
            <div className="space-y-2">
              <StatusBadge>{c.current}</StatusBadge>
              <p>
                {dayMonth(clock(Date.parse(booked.start)).date)} · {at(booked.start)}
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  length(booked.duration);
                  changeZone(booked.zone);
                  select(localClock(booked.zone)(Date.parse(booked.start)).date, booked.start);
                  setName(booked.name);
                  setEmail(booked.email);
                  setNote(booked.note);
                  show("done");
                }}
              >
                {c.keep}
              </Button>
            </div>
          )}
        </div>
        {stage === "time" ? (
          date ? (
            <>
              <div ref={calendar} className="flex min-w-0 flex-col gap-3 px-5 py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-heading font-medium">{monthName(month)}</span>
                    <p className="text-xs text-ink-secondary">
                      {t.days} · {num(dates.filter((d) => monthStart(d) === month).length)}
                    </p>
                  </div>
                  {[-1, 1].map((n) => (
                    <GlyphButton
                      key={n}
                      variant="ghost"
                      label={n < 0 ? words.dateControls.previousMonth : words.dateControls.nextMonth}
                      disabled={index >= 0 && !months[index + n]}
                      onClick={() => turn(n)}
                    >
                      {n < 0 ? <ChevronLeft /> : <ChevronRight />}
                    </GlyphButton>
                  ))}
                </div>
                <div className="[&_button]:min-h-11 [&_button[aria-disabled=true]]:text-ink-disabled [&_button[aria-disabled=false]:not([aria-selected=true])_span]:bg-fill [&_button[aria-selected=true]_span]:bg-brand-tint! [&_button[aria-selected=true]_span]:text-brand-ink!">
                  <CalendarGrid
                    month={month}
                    today={today()}
                    cursor={cursor || date}
                    bounds={{ min: dates[0], max: dates[dates.length - 1] }}
                    selection={{ from: date }}
                    available={(d) => dates.includes(d)}
                    onPick={(d) => select(d)}
                    onMove={(d) => {
                      move(d);
                      requestAnimationFrame(() =>
                        calendar.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus(),
                      );
                    }}
                  />
                </div>
                <div className="mt-auto border-t border-hairline py-2 text-xs">
                  {t.soon}
                  <div className="mt-2 grid grid-cols-3 gap-1">
                    {available.slice(0, 3).map((s) => (
                      <button
                        type="button"
                        key={s.start}
                        aria-pressed={slot === s.start}
                        className="rounded-lg border border-hairline p-2 text-ink-secondary hover:bg-fill-hover aria-pressed:bg-brand-tint aria-pressed:text-brand-ink"
                        onClick={() => select(s.date, s.start)}
                      >
                        {dayMonth(s.date)}
                        <br />
                        <span className="text-body font-medium text-ink">{at(s.start)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex min-w-0 flex-col gap-4 rounded-xl bg-surface-sunken px-5 py-4">
                <div>
                  <h3 className="text-heading font-medium">{longDay(date)}</h3>
                  <p className="text-xs text-ink-secondary">
                    {t.times} · {num(day.length)} · {t.late} · {num(day.filter((s) => late(s.minute)).length)}
                  </p>
                </div>
                <Select
                  aria-label={t.local}
                  value={zone}
                  options={zones.map((value) => ({
                    value,
                    label: `${value.split("/").at(-1)?.replaceAll("_", " ")} · ${localClock(value)(Date.parse(day[0].start)).offset}`,
                  }))}
                  onValueChange={(v) => {
                    changeZone(v);
                    reset();
                  }}
                />
                <div className="text-xs text-ink-secondary">
                  {active ? words.work.planning.kit.window : t.hours}
                  <p className="text-figure font-medium text-ink tabular-nums">
                    {at(active?.start ?? day[0].start)} – {end(active?.start ?? day[day.length - 1].start)}
                  </p>
                  <div className="relative mt-2 h-2 overflow-hidden rounded-full bg-fill">
                    {day.map((s) => (
                      <span
                        key={s.start}
                        className={s === active ? "absolute z-1 h-full bg-brand" : "absolute h-full bg-ink-secondary"}
                        style={{ left: `${s.minute / 14.4}%`, width: `${duration / 14.4}%` }}
                      />
                    ))}
                  </div>
                  <div aria-hidden className="mt-1 flex justify-between text-ink-secondary tabular-nums">
                    {["00", "06", "12", "18", "24"].map((hour) => (
                      <span key={hour}>{hour}</span>
                    ))}
                  </div>
                </div>
                <SlotTimes
                  day={{ date, slots: day.map((s) => s.start) }}
                  className="grid-cols-2 @md:grid-cols-2"
                  chosen={slot}
                  onPick={choose}
                  format={(s) => {
                    const c = clock(Date.parse(s));
                    return `${at(s)}${late(c.minute) ? " ☾" : ""}`;
                  }}
                />
                <Button
                  className="mt-auto"
                  disabled={!active || (booked?.start === slot && booked.duration === duration)}
                  onClick={() => show("details")}
                >
                  {t.next}
                  {active && ` · ${at(active.start)}`}
                </Button>
              </div>
            </>
          ) : (
            <p className="px-5 py-4">{words.blocks.slots.none}</p>
          )
        ) : stage === "cancelled" ? (
          <div className="flex flex-col items-start gap-4 p-5 @3xl:col-span-2">
            <StatusBadge>{c.cancelled}</StatusBadge>
            <Button onClick={reset}>{t.again}</Button>
          </div>
        ) : (
          <div className="space-y-4 p-5 @3xl:col-span-2">
            <h4 className="text-heading">{stage === "done" ? words.work.planning.team.booked : t.next}</h4>
            <p className="text-body text-ink-secondary">
              {longDay(clock(Date.parse(slot)).date)} · {zone}
              <span className="block text-figure font-medium text-ink tabular-nums">
                {at(slot)} – {end(slot)}
              </span>
            </p>
            {stage === "done" ? (
              <>
                <p>
                  {name} · {email}
                </p>
                <div className="flex flex-wrap gap-2">
                  {onMove && <Button onClick={reset}>{c.move}</Button>}
                  {onCancel && booked && (
                    <ConfirmButton
                      variant="outline"
                      act={c.cancel}
                      title={`${c.cancel} · ${title}?`}
                      onConfirm={() =>
                        confirmWrite(async () => {
                          await onCancel(booked);
                          reserve(undefined);
                          show("cancelled");
                        })
                      }
                    />
                  )}
                </div>
              </>
            ) : (
              <>
                <Input label={t.name} value={name} onValueChange={setName} />
                <Input label={t.email} type="email" value={email} onValueChange={setEmail} />
                <Input label={t.note} value={note} onValueChange={setNote} />
                <div className="flex flex-wrap justify-between gap-2">
                  <Button variant="outline" onClick={() => show("time")}>
                    {t.back}
                  </Button>
                  <ConfirmButton
                    act={action}
                    title={`${action} · ${email}?`}
                    disabled={!active || !name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)}
                    onConfirm={() =>
                      confirmWrite(async () => {
                        const next = { start: slot, duration, zone, name, email, note };
                        if (booked && onMove) await onMove(booked, next);
                        else await onBook(next);
                        reserve(next);
                        show("done");
                      })
                    }
                  />
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
