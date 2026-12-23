import { useId, useLayoutEffect, useRef, useState } from "react";
import { EnterKey, MapPin } from "@/house/icons";
import { words } from "@/house/locale";
import { AnchoredPanel } from "@/house/overlay/panel";
import { useMediaQuery } from "@/lib/use-media-query";
import { useListbox } from "./listbox";
import { toast } from "./toast";
import "@/styles/field-parts.css";

export interface AddressMatch { id: string; label: string; city: string }
export interface AddressAutocompleteProps {
  label: string;
  value: string;
  onChange: (text: string, match?: AddressMatch) => void;
  suggest: (text: string) => readonly AddressMatch[] | Promise<readonly AddressMatch[]>;
}

export function AddressAutocomplete({ label, value, onChange, suggest }: AddressAutocompleteProps) {
  const t = words.parts.fields.address;
  const id = useId();
  const anchor = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const mobileInput = useRef<HTMLInputElement>(null);
  const [width, setWidth] = useState<number>();
  const serial = useRef(0);
  const phone = useMediaQuery("(max-width: 639px)");
  const [open, setOpen] = useState(false);
  const [manual, setManual] = useState(false);
  const [status, setStatus] = useState("");
  const [rows, setRows] = useState<readonly AddressMatch[]>([]);
  const list = useListbox(id, rows, open);
  useLayoutEffect(() => {
    // The drawer first moves focus to its trap, including on a strict-mode remount.
    if (open && phone) queueMicrotask(() => mobileInput.current?.focus());
  }, [open, phone]);

  function close() {
    serial.current++;
    setOpen(false);
  }
  async function search(text: string) {
    const request = ++serial.current;
    setWidth(anchor.current?.offsetWidth);
    setOpen(true);
    setRows([]);
    list.setIndex(-1);
    setStatus(text.trim() ? t.loading : "");
    if (!text.trim()) return;
    try {
      const matches = await suggest(text.trim());
      if (request !== serial.current) return;
      setRows(matches);
      setStatus(matches.length ? "" : t.none);
    } catch {
      if (request !== serial.current) return;
      setStatus(t.failed);
      toast.error(t.failed);
    }
  }
  function pick(row?: AddressMatch) {
    close();
    if (row) onChange(`${row.label}, ${row.city}`, row);
    else setManual(true);
    requestAnimationFrame(() => input.current?.focus());
  }
  function field(drawer: boolean) {
    const expanded = open && phone === drawer;
    return <div className="field-part form-field flex items-center gap-2 px-3">
      <MapPin className="size-4 shrink-0 text-ink-secondary" aria-hidden />
      <input ref={drawer ? mobileInput : input}
        placeholder={t.search} autoComplete="off" aria-label={label} role="combobox" aria-autocomplete="list"
        aria-expanded={expanded} aria-controls={expanded ? id : undefined} aria-activedescendant={expanded ? list.active : undefined}
        className="h-11 min-w-0 flex-1" value={value}
        onChange={e => { onChange(e.target.value); if (!manual) void search(e.target.value); }}
        onKeyDown={e => {
          if (e.key === "Escape" && open) { e.preventDefault(); close(); }
          if (e.key === "Tab" && !phone) close();
          if (!manual && ["ArrowDown", "ArrowUp"].includes(e.key)) {
            e.preventDefault();
            if (!open) void search(value);
            else list.move(e.key, true);
          }
          if (open && e.key === "Enter" && !e.nativeEvent.isComposing) {
            e.preventDefault();
            pick(rows[list.index]);
          }
        }} />
    </div>;
  }
  return <div className="field-parts space-y-1 text-body">
    <div ref={anchor}>{field(false)}</div>
    <button type="button" className="rounded-full px-1 py-1 text-xs text-ink-secondary hover:underline"
      onClick={() => { if (manual) { setManual(false); void search(value); input.current?.focus(); } else pick(); }}>
      {manual ? t.search : t.manual}
    </button>
    <AnchoredPanel label={label} anchor={anchor} open={open} close={close} width={width}>
      {phone && <div className="p-2">{field(true)}</div>}
      {status && <p role="status" className="p-3 text-body text-ink-secondary">{status}</p>}
      <div id={id} role="listbox" aria-label={label}>
        {rows.map((row, index) => {
          const start = row.label.toLowerCase().indexOf(value.toLowerCase());
          const end = start + value.length;
          return <div role="option" key={row.id} id={`${id}-${index}`} aria-selected={list.index === index}
            className="menu-row" data-active={list.index === index || undefined}
            onMouseDown={e => e.preventDefault()} onPointerMove={() => list.setIndex(index)} onClick={() => pick(row)}>
            <span className="menu-text">
              <span className="truncate">{start < 0 ? row.label : <>{row.label.slice(0, start)}<span className="font-medium">{row.label.slice(start, end)}</span>{row.label.slice(end)}</>}</span>
              <span className="menu-sub">{row.city}</span>
            </span>
            {list.index === index && <EnterKey aria-hidden className="size-4 shrink-0" />}
          </div>;
        })}
      </div>
      <button type="button" className="menu-row w-full" onClick={() => pick()}>{t.manual}</button>
    </AnchoredPanel>
  </div>;
}
