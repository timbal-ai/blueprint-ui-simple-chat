import { useId, useRef, useState } from "react";
import { FieldSearch, X } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { Checkbox } from "@/stacks/ui/checkbox";
import { Input } from "@/stacks/ui/input";
import { fold, setChecked } from "./choice-model";
import { ColorSwatch, type Swatch } from "./color-swatch";
import { useListbox } from "./listbox";
import { toast } from "./toast";

export interface RecordLabel {
  id: string;
  label: string;
  color: string;
}

export interface LabelPickerProps {
  label: string;
  options: readonly RecordLabel[];
  value: readonly string[];
  onChange: (ids: string[]) => void;
  colors: readonly Swatch[];
  /** Add the label to options and return its id. */
  onCreate: (label: string, color: string) => string | Promise<string>;
}

export function LabelPicker({ label, options, value, colors, onChange, onCreate }: LabelPickerProps) {
  const say = words.parts.choice.labels;
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<string>();
  const [busy, setBusy] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const color = colors.find(c => c.value === picked && !c.disabled)?.value ?? colors.find(c => !c.disabled)?.value;
  const id = useId();
  const rows = options.filter(o => fold(o.label).includes(fold(query)));
  const canCreate = !!color && !!query.trim() && !rows.some(o => fold(o.label) === fold(query));
  const list = useListbox(id, canCreate ? [...rows, { label: query }] : rows, true);
  function filter(text: string) {
    setQuery(text);
    list.setIndex(text ? 0 : -1);
  }
  async function create() {
    if (!canCreate || busy || !color) return;
    setBusy(true);
    try {
      const added = await onCreate(query.trim(), color);
      onChange(setChecked(value, [added], true));
      filter("");
    } catch {
      toast.error(words.confirm.failed);
    } finally {
      setBusy(false);
      requestAnimationFrame(() => search.current?.focus());
    }
  }
  const dot = (item: RecordLabel) => <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />;
  return (
    <section className="choice-card max-w-md" aria-label={label}>
      <div className="mb-3 font-medium">{label}</div>
      {!!value.length && <div className="mb-3 flex flex-wrap gap-1.5">
        {value.map(key => {
          const item = options.find(o => o.id === key);
          return item && <button key={key} type="button" aria-label={`${say.remove} ${item.label}`} disabled={busy}
            className="choice-enter flex min-h-7 max-w-full items-center gap-1.5 rounded-full border border-hairline px-2.5 hover:bg-fill max-sm:min-h-11"
            onClick={() => { onChange(setChecked(value, [key], false)); search.current?.focus(); }}>
            {dot(item)}<span className="truncate">{item.label}</span><X className="size-3.5 shrink-0 text-ink-secondary" />
          </button>;
        })}
      </div>}
      <Input ref={search} leadingIcon={<FieldSearch />} placeholder={say.search} aria-label={say.search}
        aria-controls={`${id}-list`} aria-activedescendant={list.active} value={query} onValueChange={filter} readOnly={busy}
        onKeyDown={e => {
          if (busy || e.nativeEvent.isComposing) return;
          if (e.key === "ArrowDown" || e.key === "ArrowUp") list.move(e.key, true);
          else if (e.key === "Escape" && query) filter("");
          else if (e.key === "Backspace" && !query && value.length) onChange(value.slice(0, -1));
          else if (e.key === "Enter") {
            const item = rows[list.index];
            if (item) onChange(setChecked(value, [item.id], !value.includes(item.id)));
            else void create();
          } else return;
          e.preventDefault();
          e.stopPropagation();
        }} />
      <div id={`${id}-list`} className="mt-2 max-h-64 overflow-y-auto p-1">
        {rows.map((item, i) => <Checkbox key={item.id} id={`${id}-${i}`} disabled={busy}
          className={cn("flex! min-h-9 w-full items-center! rounded-lg px-2 hover:bg-fill max-sm:min-h-11", list.index === i && "bg-fill")}
          label={<span className="flex items-center gap-2 wrap-anywhere">{dot(item)}{item.label}</span>}
          checked={value.includes(item.id)} onCheckedChange={on => onChange(setChecked(value, [item.id], on))} />)}
        {canCreate && <div className="mt-1 border-t border-hairline pt-2">
          <ColorSwatch options={colors} size="sm" value={color ?? ""} onChange={setPicked} />
          <Button id={`${id}-${rows.length}`} className="mt-2 max-w-full" size="sm" variant="secondary" loading={busy}
            onClick={() => void create()}><span className="truncate">{say.create} “{query.trim()}”</span></Button>
        </div>}
        {!rows.length && !canCreate && <p className="text-ink-secondary">{say.empty}</p>}
      </div>
    </section>
  );
}
