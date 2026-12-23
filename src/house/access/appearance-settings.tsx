import { SegmentedControl } from "@/house/controls/segmented-control";
import { SettingsRow } from "@/house/controls/settings-row";
import { Slider } from "@/house/controls/slider";
import { Calendar, Folder, Inbox, Settings } from "@/house/icons";
import { words } from "@/house/locale";
import { num } from "@/house/format";
import { useMediaQuery } from "@/lib/use-media-query";
import { PermissionMark, PreferencePanel } from "./preference-panel";
import { type Preferences, usePreferences } from "./preferences";
export interface AppearancePreferences {
  theme: "auto" | "light" | "dark";
  compact: boolean;
  icons: boolean;
  size: number;
  contrast: boolean;
}
export interface AppearanceSettingsProps extends Preferences<AppearancePreferences> {
  workspace: string;
  messages: readonly { name: string; subject: string; time: string }[];
}
export function AppearanceSettings(props: AppearanceSettingsProps) {
  const s = words.work.access.prefs,
    form = usePreferences(props),
    { data: v, update } = form;
  const device = useMediaQuery("(prefers-color-scheme: dark)") ? "dark" : "light",
    theme = v.theme === "auto" ? device : v.theme;
  const nav = [Inbox, Folder, Calendar, Settings];
  return (
    <PreferencePanel
      mark={<Settings />}
      changes={form.keys.map((k) => ({ theme: s.theme, compact: s.density, icons: s.sidebar, contrast: s.contrast, size: s.size })[k])}
      saveInAside
      saveShortcut
      title={s.look}
      detail={`${props.workspace} · ${words.work.access.guidance.appearance}`}
      form={form}
      savedAt={props.savedAt}
      aside={
        <>
          <div className="flex justify-between text-xs">
            {s.preview}
            <span>
              {s[theme]} · {num(v.size)} px
            </span>
          </div>
          <div
            style={{ colorScheme: theme, color: "CanvasText", background: "Canvas", fontSize: v.size }}
            className="flex min-h-64 overflow-hidden rounded-xl border border-hairline leading-normal"
          >
            <div className="space-y-4 bg-fill p-2 text-xs">
              {!v.icons && <p className="font-medium">{props.workspace}</p>}
              {nav.map((Icon, i) => (
                <div key={i} className="flex items-center gap-1 rounded-md p-1 first-of-type:bg-fill">
                  <Icon className="size-4" />
                  {!v.icons && [s.inbox, s.projects, s.calendar, s.settings][i]}
                </div>
              ))}
            </div>
            <div className="min-w-0 flex-1 p-2">
              <p className="mb-2 flex items-center justify-between font-medium">
                {s.inbox}
                <span className="rounded-full bg-fill px-1.5 text-xs">{num(props.messages.length)}</span>
              </p>
              {props.messages.slice(0, v.compact ? 8 : 5).map((x) => (
                <div key={x.subject} className={v.contrast ? "border-t" : "border-t border-hairline"}>
                  <div className={v.compact ? "py-1" : "py-2"}>
                    {!v.compact && <p className="truncate font-medium">{x.name}</p>}
                    <div className="flex items-center gap-1">
                      <p className={v.contrast ? "truncate" : "truncate opacity-70"}>{x.subject}</p>
                      <span className="ml-auto text-xs">{x.time}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <p className="text-xs text-ink-secondary">
            {v.compact ? s.compact : s.roomy} · {v.icons ? s.icons : s.labels}
          </p>
        </>
      }
    >
      <h3 className="text-heading font-medium">{s.theme}</h3>
      <div className="grid grid-cols-3 gap-2">
        {(["light", "dark", "auto"] as const).map((k) => (
          <button
            key={k}
            aria-pressed={v.theme === k}
            onClick={() => update({ theme: k })}
            className="space-y-2 rounded-xl border border-hairline p-1 text-start aria-pressed:border-brand"
          >
            <span className="flex overflow-hidden rounded-lg">
              {(k === "auto" ? ["light", "dark"] : [k]).map((t) => (
                <span key={t} style={{ colorScheme: t, background: "Canvas", color: "CanvasText" }} className="flex h-14 flex-1 gap-1 p-2">
                  <span className="w-1/5 rounded bg-current opacity-20" />
                  <span className="flex-1 space-y-1 rounded border border-hairline p-1">
                    <span className="block h-1 w-2/3 rounded bg-current opacity-60" />
                    <span className="block h-1 rounded bg-current opacity-20" />
                  </span>
                </span>
              ))}
            </span>
            <span className="flex items-center gap-1 px-1 pb-1">
              <PermissionMark decorative ok={v.theme === k} />
              {s[k]}
            </span>
          </button>
        ))}
      </div>
      <p className="text-xs text-ink-secondary">
        {s.auto} · {s[device]}
      </p>
      {(["compact", "icons"] as const).map((key, i) => (
        <div key={key} className="flex flex-wrap items-center justify-between gap-2 py-1">
          <span>
            <span className="text-sm font-medium">{i ? s.sidebar : s.density}</span>
            <span className="block text-xs text-ink-secondary">
              {i ? words.work.access.guidance.sidebar : words.work.access.guidance.density}
            </span>
          </span>
          <SegmentedControl
            aria-label={i ? s.sidebar : s.density}
            options={[
              { value: "false", label: i ? s.labels : s.roomy },
              { value: "true", label: s[key] },
            ]}
            value={String(v[key])}
            onValueChange={(value) => update({ [key]: value === "true" })}
          />
        </div>
      ))}
      <div className="flex justify-between border-t border-hairline pt-4">
        <span className="text-sm font-medium">{s.size}</span>
        <span>{num(v.size)} px</span>
      </div>
      <Slider
        aria-label={s.size}
        min={12}
        max={18}
        step={1}
        value={[v.size]}
        formatValue={(size) => `${num(size)} px`}
        onValueChange={([size]) => update({ size })}
      />
      <p className="text-xs text-ink-secondary">{words.work.access.guidance.size}</p>
      <SettingsRow
        variant="switch"
        label={s.contrast}
        description={s.contrastHint}
        checked={v.contrast}
        onCheckedChange={(contrast) => update({ contrast })}
      />
    </PreferencePanel>
  );
}
