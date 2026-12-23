import { useRef, useState } from "react";
import { DropdownMenu, type DropdownMenuProps } from "@/house/controls/dropdown-menu";
import { GlyphButton } from "@/house/controls/glyph-button";
import { Tick } from "@/house/icons";
import { words } from "@/house/locale";
import { AnchoredPanel } from "@/house/overlay/panel";
import { useMediaQuery } from "@/lib/use-media-query";
import { cn } from "@/lib/utils";
import { Input } from "@/stacks/ui/input";

/** Keep the field and filter menus inside a focus-trapped sheet on narrow screens. */
export function RecordMenu({ label, ...props }: DropdownMenuProps & { label: string }) {
  const phone = useMediaQuery("(max-width: 639px)");
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  if (!phone) return <DropdownMenu {...props} />;
  const { triggerLabel, triggerClassName, glyphLabel, search, groups, value = [], onValueChange } = props;
  const items = groups.flatMap(group => group.items).filter(item => item.label.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()));
  const show = () => { setQuery(""); setOpen(true); };
  return <>
    {glyphLabel
      ? <GlyphButton ref={trigger} label={glyphLabel} size="xs" variant="ghost" className="size-11!" aria-haspopup="dialog" onClick={show}>{props.trigger}</GlyphButton>
      : <button type="button" ref={trigger} aria-label={triggerLabel} className={triggerClassName} aria-haspopup="dialog" aria-expanded={open} onClick={show}>{props.trigger}</button>}
    <AnchoredPanel anchor={trigger} open={open} close={() => setOpen(false)} label={label}>
      {search && <div className="mb-2 px-2"><Input aria-label={search} placeholder={search} value={query} onChange={e => setQuery(e.target.value)} /></div>}
      {!items.length && <p className="p-3 text-body text-ink-secondary">{words.controls.empty}</p>}
      {items.map(item => <button key={item.id} type="button" disabled={item.disabled} aria-pressed={item.checkbox ? value.includes(item.id) : undefined}
        className={cn("flex min-h-11 w-full items-center gap-2 rounded-xl px-3 text-left text-sm hover:bg-fill disabled:opacity-50", item.destructive && "text-danger")}
        onClick={() => {
          if (item.checkbox) onValueChange?.(value.includes(item.id) ? value.filter(id => id !== item.id) : [...value, item.id]);
          else setOpen(false);
          item.onSelect?.();
        }}>
        {item.icon}{item.label}{item.checkbox && value.includes(item.id) && <Tick className="ml-auto size-4" />}
      </button>)}
    </AnchoredPanel>
  </>;
}
