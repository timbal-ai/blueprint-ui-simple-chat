import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { LOCALE } from "@/house/format";
import { FieldArrows, FieldCheck, FieldSearch } from "@/house/icons";
import { words } from "@/house/locale";
import { FloatingPanel } from "@/house/menu/floating-panel";
import { AnchoredPanel } from "@/house/overlay/panel";
import { useMediaQuery } from "@/lib/use-media-query";
import { Input } from "@/stacks/ui/input";
import { countryOptions, filterCountries, type CallingRegion } from "./country-model";
import { useListbox } from "./listbox";
import "@/styles/choice.css";

export type { CallingRegion } from "./country-model";
export interface CountrySelectProps {
  label: string;
  regions: readonly CallingRegion[];
  value: string;
  onChange: (code: string, prefix: string) => void;
}

export function CountrySelect({ label, regions, value, onChange }: CountrySelectProps) {
  const say = words.parts.choice.country;
  const id = useId();
  const anchor = useRef<HTMLButtonElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const phone = useMediaQuery("(max-width: 639px)");
  const options = useMemo(() => countryOptions(regions, LOCALE), [regions]);
  const rows = filterCountries(options, query, recent);
  const selected = options.find(o => o.code === value);
  const list = useListbox(id, rows, open);
  const count = query.trim() ? 0 : rows.filter(o => recent.includes(o.code)).length;
  useLayoutEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => search.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [open, phone]);
  function dismiss() {
    setOpen(false);
    anchor.current?.focus({ preventScroll: true });
  }
  function choose(index: number) {
    const item = rows[index];
    if (!item) return;
    setRecent([item.code, ...recent.filter(code => code !== item.code)].slice(0, 3));
    dismiss();
    onChange(item.code, item.prefix);
  }
  const content = (
    <div className="choice-country p-2">
      <Input ref={search} role="combobox" aria-expanded={open} aria-controls={`${id}-rows`} aria-activedescendant={list.active}
        placeholder={say.search} aria-label={say.search} leadingIcon={<FieldSearch />} value={query}
        onValueChange={text => { setQuery(text); list.setIndex(0); }}
        onKeyDown={e => {
          if (e.nativeEvent.isComposing) return;
          if (e.key === "ArrowUp" || e.key === "ArrowDown") list.move(e.key, true);
          else if (e.key === "Enter") choose(list.index);
          else if (e.key === "Escape" || (!phone && e.key === "Tab")) dismiss();
          else return;
          e.preventDefault();
          e.stopPropagation();
        }} />
      <div className="menu-list mt-2 max-h-64 overflow-y-auto" id={`${id}-rows`} role="listbox" aria-label={label}>
        {rows.map((row, index) => <div key={row.code} role="presentation">
          {count > 0 && (index === 0 || index === count) && <div className="menu-label">{index ? say.all : say.recent}</div>}
          <div className="menu-row max-sm:min-h-11" id={`${id}-${index}`} role="option" aria-selected={value === row.code}
            data-active={list.index === index || undefined} onPointerMove={() => list.setIndex(index)}
            onMouseDown={e => e.preventDefault()} onClick={() => choose(index)}>
            <span aria-hidden>{row.flag}</span>
            <span className="flex-1">{row.label} <span className="text-xs text-ink-secondary">{row.code}</span></span>
            <span className="tabular-nums text-ink-secondary">{row.prefix}</span>
            <span className="size-4">{value === row.code && <FieldCheck />}</span>
          </div>
        </div>)}
      </div>
      {!rows.length && <p role="status" className="p-3 text-body text-ink-secondary">{say.empty}</p>}
    </div>
  );
  function show() {
    setQuery("");
    list.setIndex(0);
    setOpen(true);
  }
  return (
    <div className="choice-country w-full max-w-sm text-body">
      <label className="mb-1.5 block font-medium" htmlFor={id}>{label}</label>
      <button type="button" ref={anchor} id={id} aria-haspopup={phone ? "dialog" : "listbox"} aria-expanded={open}
        className="choice-trigger form-field form-line flex w-full items-center gap-2 bg-card text-left outline-none"
        onClick={open ? dismiss : show} onKeyDown={event => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); show(); }
        }}>
        {selected && <span key={selected.code} className="choice-enter" aria-hidden>{selected.flag}</span>}
        <span className="flex-1 truncate">{selected?.label ?? say.search}</span>
        <span className="text-ink-secondary">{selected?.prefix}</span><FieldArrows className="size-4 text-ink-tertiary" />
      </button>
      {phone ? <AnchoredPanel anchor={anchor} label={label} open={open} close={dismiss}>{content}</AnchoredPanel>
        : <FloatingPanel anchor={anchor} open={open} label={label} coverField onOutside={() => setOpen(false)}>{content}</FloatingPanel>}
    </div>
  );
}
