import { useMemo, useState } from "react";
import { Input } from "@/stacks/ui/input";
import { Textarea } from "@/stacks/ui/textarea";
import { Avatar } from "@/stacks/ui/avatar";
import { User, Briefcase, Globe } from "@/house/icons";
import { Meter } from "@/house/figures/marks";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { SettingsRow } from "@/house/controls/settings-row";
import { Select } from "@/house/controls/select";
import { words } from "@/house/locale";
import { LOCALE, pct, weekday } from "@/house/format";
import { PreferencePanel, Picture } from "./preference-panel";
import { usePreferences, validHandle, useImage, options, type Preferences } from "./preferences";
export interface ProfilePreferences {
  first: string;
  last: string;
  handle: string;
  display: "first" | "full" | "handle";
  photo?: File | null;
  job: string;
  place: string;
  team: string;
  pronouns: string;
  about: string;
  local: boolean;
  zone: string;
  language: string;
  date: "short" | "medium" | "long";
  monday: boolean;
  clock: boolean;
}
export interface ProfileSettingsProps extends Preferences<ProfilePreferences> {
  email: string;
  teams: readonly string[];
  pronouns: readonly string[];
  languages: readonly string[];
  zones: readonly string[];
  now: Date;
}
export function ProfileSettings(props: ProfileSettingsProps) {
  const { prefs: s, portal } = words.work.access,
    form = usePreferences(props),
    { data: v, update } = form,
    [i, select] = useState(0),
    [search, filter] = useState("");
  const src = useImage(v.photo),
    name = v.display === "first" ? v.first : v.display === "handle" ? `@${v.handle}` : `${v.first} ${v.last}`;
  const fields = [v.first, v.last, v.handle, v.job, v.team, v.place, v.pronouns, v.about],
    score = fields.filter((x) => x.trim()).length / fields.length;
  const { now, zones } = props;
  const times = useMemo(() => {
    const result = new Map<string, string>();
    for (const timeZone of new Set([v.zone, ...(i === 2 ? zones : [])])) {
      result.set(
        timeZone,
        new Intl.DateTimeFormat(LOCALE, {
          timeZone,
          hour: "numeric",
          minute: "2-digit",
          hour12: !v.clock,
          timeZoneName: "shortOffset",
        }).format(now),
      );
    }
    return result;
  }, [now, zones, v.zone, v.clock, i]);
  const time = (zone: string) => times.get(zone);
  const matches = [...times.keys()].filter((z) => z.replaceAll("_", " ").toLowerCase().includes(search.trim().toLowerCase()));
  const date = (dateStyle: ProfilePreferences["date"]) =>
    new Intl.DateTimeFormat(LOCALE, { dateStyle, timeZone: v.zone }).format(props.now);
  const tabs = [
    { label: s.identity, icon: <User /> },
    { label: s.role, icon: <Briefcase /> },
    { label: s.region, icon: <Globe /> },
  ];
  const invalid = !validHandle(v.handle) || !v.first.trim() || !v.last.trim();
  return (
    <PreferencePanel
      mark={<User />}
      title={s.profile}
      detail={words.work.access.guidance.profile}
      tabs={tabs}
      index={i}
      select={select}
      savedAt={props.savedAt}
      form={form}
      invalid={invalid}
      aside={
        <>
          <div className="space-y-2">
            <div className="flex items-baseline justify-between text-body text-ink-secondary">
              {s.completion}
              <span className="text-figure font-medium tabular-nums text-ink">{pct(score)}</span>
            </div>
            <Meter className="w-full" value={score} />
          </div>
          <p className="text-xs text-ink-secondary">{s.preview}</p>
          <div className="space-y-3 rounded-xl border border-hairline bg-card p-3">
            <div className="flex items-center gap-3">
              <Avatar src={src} name={name} />
              <div>
                <span className="text-heading font-medium">{name}</span>
                <p className="text-xs text-ink-secondary">
                  @{v.handle} · {v.pronouns}
                </p>
              </div>
            </div>
            <div>
              {v.job} · {v.team}
              <p className="text-xs text-ink-secondary">{v.place}</p>
            </div>
            <p className="text-sm">{v.about}</p>
            {v.local && (
              <p className="border-t border-hairline pt-3 text-xs">
                {time(v.zone)} · {v.zone}
              </p>
            )}
          </div>
        </>
      }
    >
      {i === 0 && (
        <>
          <Picture file={v.photo} change={(photo) => update({ photo })} name={name} />
          <div className="grid gap-4 @2xl:grid-cols-2">
            {(["first", "last", "handle"] as const).map((key) => (
              <Input
                key={key}
                label={s[key]}
                value={v[key]}
                onValueChange={(value) => update({ [key]: value })}
                maxLength={60}
                hint={key === "handle" ? words.work.access.guidance.handle : undefined}
                error={!v[key].trim() ? s.required : key === "handle" && !validHandle(v.handle) ? s.invalid : undefined}
              />
            ))}
            <Input readOnly label={portal.email} value={props.email} hint={s.verified} />
          </div>
          <p className="text-sm font-medium">{s.display}</p>
          <SegmentedControl
            layout="stretch"
            aria-label={s.display}
            options={["full", "first", "handle"].map((value, j) => ({ value, label: [s.full, s.first, s.handle][j] }))}
            value={v.display}
            onValueChange={(value) => update({ display: value as ProfilePreferences["display"] })}
          />
          <p className="text-xs text-ink-secondary">{name}</p>
        </>
      )}
      {i === 1 && (
        <>
          <div className="grid gap-4 @2xl:grid-cols-2">
            {(["job", "place"] as const).map((key) => (
              <Input key={key} label={s[key]} value={v[key]} maxLength={80} onValueChange={(value) => update({ [key]: value })} />
            ))}
            <Select label={s.team} options={options(props.teams)} value={v.team} onValueChange={(team) => update({ team })} />
            <Select
              label={s.pronouns}
              options={options(props.pronouns)}
              value={v.pronouns}
              onValueChange={(pronouns) => update({ pronouns })}
            />
          </div>
          <Textarea
            hint={words.work.access.guidance.intro}
            label={s.about}
            maxLength={160}
            value={v.about}
            onValueChange={(about) => update({ about })}
          />
          <SettingsRow
            variant="switch"
            label={s.local}
            description={`${words.work.access.guidance.time} ${v.zone} · ${time(v.zone)}`}
            checked={v.local}
            onCheckedChange={(local) => update({ local })}
          />
        </>
      )}
      {i === 2 && (
        <div className="grid gap-5 @3xl:grid-cols-2">
          <div>
            <Input label={s.zone} value={search} onValueChange={filter} />
            <div className="mt-2 max-h-64 overflow-y-auto">
              {!matches.length && <p role="status">{words.work.access.common.empty}</p>}
              {matches.map((z) => (
                <button
                  key={z}
                  className="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-2 text-start hover:bg-fill aria-pressed:bg-surface-sunken"
                  aria-pressed={z === v.zone}
                  onClick={() => update({ zone: z })}
                >
                  {z.replaceAll("_", " ")}
                  <span className="text-xs">{time(z)}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            <Select
              label={s.language}
              options={options(props.languages)}
              value={v.language}
              onValueChange={(language) => update({ language })}
            />
            <Select
              label={s.date}
              options={(["short", "medium", "long"] as const).map((value) => ({ value, label: date(value) }))}
              value={v.date}
              onValueChange={(value) => update({ date: value as ProfilePreferences["date"] })}
            />
            <p className="text-sm font-medium">{s.start}</p>
            <SegmentedControl
              aria-label={s.start}
              value={String(v.monday)}
              options={[
                { value: "false", label: weekday("2027-01-03") },
                { value: "true", label: weekday("2027-01-04") },
              ]}
              onValueChange={(v) => update({ monday: v === "true" })}
            />
            <SettingsRow
              variant="switch"
              label={s.clock}
              description={`${date(v.date)} · ${time(v.zone)}`}
              checked={v.clock}
              onCheckedChange={(clock) => update({ clock })}
            />
          </div>
        </div>
      )}
    </PreferencePanel>
  );
}
