import { useEffect, useRef, useState } from "react";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { Select } from "@/house/controls/select";
import { toast } from "@/house/controls/toast";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Switch } from "@/stacks/ui/switch";
import { AnchoredPanel } from "./panel";
import { saveDisplay, parseDisplay, readDisplay, type DisplayChoice, type DisplayPreferences, type ViewOrder } from "./preferences";

export type { DisplayChoice, DisplayPreferences } from "./preferences";
interface Props {
  name: string;
  fields: readonly DisplayChoice[];
  views: readonly DisplayChoice[];
  value: DisplayPreferences;
  onChange: (next: DisplayPreferences) => void;
  onSave?: (next: DisplayPreferences) => Promise<void>;
  inline?: boolean;
}

export function DisplaySettings({ name, fields, views, value, onChange, onSave, inline }: Props) {
  const text = words.parts.windows.display;
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"busy" | "saved" | "error">();
  const trigger = useRef<HTMLButtonElement>(null);
  const body = useRef<HTMLDivElement>(null);
  useEffect(() => { if (open) body.current?.querySelector<HTMLButtonElement>("button[tabindex='0'], button[role=combobox]")?.focus(); }, [open]);
  const current = parseDisplay(value, views, fields);
  const order = current.order[current.view];
  const busy = status === "busy";
  function change(patch: Partial<DisplayPreferences>) {
    setStatus(undefined);
    onChange({ ...current, ...patch });
  }
  function update(patch: Partial<ViewOrder>) {
    change({ order: { ...current.order, [current.view]: { ...order, ...patch } } });
  }
  async function save() {
    if (busy) return;
    setStatus("busy");
    try {
      await onSave?.(current);
      saveDisplay(name, current);
      setStatus("saved");
    } catch {
      setStatus("error");
      toast.error(text.failed);
    }
  }
  if (!views.length || !fields.length) return <p role="status">{words.controls.empty}</p>;
  const settings = (
    <div ref={body} className="window-settings grid gap-3 p-3 text-body" inert={busy}>
      {views.length > 1 && <SegmentedControl layout="stretch" aria-label={text.view} value={current.view} options={views} onValueChange={view => change({ view })} />}
      <div key={current.view} className="grid gap-2">
        <div className="flex items-center justify-between gap-3">
          {text.group}<Select className="w-3/5" aria-label={text.group} value={order.group}
            options={[{ label: text.none, value: "" }, ...fields]} onValueChange={group => update({ group })} />
        </div>
        <div className="flex items-center justify-between gap-3">
          {text.sort}<Select className="w-3/5" aria-label={text.sort} value={order.sort} options={fields} onValueChange={sort => update({ sort })} />
        </div>
        <Switch label={text.descending} side="left" checked={order.descending} onCheckedChange={descending => update({ descending })} />
        <Switch label={text.nested} side="left" checked={order.nested} onCheckedChange={nested => update({ nested })} />
      </div>
      <SegmentedControl layout="stretch" aria-label={text.density} value={current.compact ? "compact" : "airy"}
        options={[{ label: text.airy, value: "airy" }, { label: text.compact, value: "compact" }]} onValueChange={v => change({ compact: v === "compact" })} />
      <fieldset className="border-t border-hairline">
        <legend className="pr-2 text-xs text-ink-secondary">{text.fields}</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {fields.map(({ value: key, label }) => <Switch key={key} size="sm" label={label} checked={current.visible.includes(key)}
            onCheckedChange={checked => change({ visible: checked ? [...current.visible, key] : current.visible.filter(k => k !== key) })} />)}
        </div>
      </fieldset>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-3">
        <Button variant="secondary" onClick={() => change(readDisplay(name, views, fields))}>{text.reset}</Button>
        <Button loading={busy} onClick={save}>{status === "saved" ? text.saved : text.save}</Button>
      </div>
      {status === "error" && <p role="alert" className="text-danger">{text.failed}</p>}
    </div>
  );
  if (inline) return <div className="window-card mx-auto max-w-sm">{settings}</div>;
  return <>
    <Button ref={trigger} variant="secondary" aria-expanded={open} onClick={() => setOpen(!open)}>{text.title}</Button>
    <AnchoredPanel anchor={trigger} width={344} label={text.title} open={open}
      close={() => { setOpen(false); trigger.current?.focus({ preventScroll: true }); }}>{settings}</AnchoredPanel>
  </>;
}
