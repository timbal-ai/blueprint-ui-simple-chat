import { useLayoutEffect, useRef, useState } from "react";
import { AnchoredPanel } from "@/house/overlay/panel";
import { useMediaQuery } from "@/lib/use-media-query";
import { DropdownMenu, type DropdownMenuProps } from "./dropdown-menu";

/** Keep the desktop action menu's keyboard handling; give the same actions full rows on phones. */
export function FieldMenu(props: DropdownMenuProps & { triggerLabel: string }) {
  const phone = useMediaQuery("(max-width: 639px)");
  const anchor = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  useLayoutEffect(() => {
    if (open) queueMicrotask(() => menu.current?.querySelector<HTMLButtonElement>("button:enabled")?.focus());
  }, [open]);
  if (!phone) return <DropdownMenu {...props} />;
  const actions = props.groups.flatMap(group => group.items);
  return <>
    <button type="button" ref={anchor} className={props.triggerClassName} aria-label={props.triggerLabel}
      aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}
      onKeyDown={event => {
        if (event.key === "ArrowDown") { event.preventDefault(); setOpen(true); }
      }}>{props.trigger}</button>
    <AnchoredPanel anchor={anchor} label={props.triggerLabel} open={open} close={() => setOpen(false)}>
      <div ref={menu} className="field-parts" onKeyDown={event => {
        if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
        event.preventDefault();
        const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("button:enabled"));
        const index = buttons.indexOf(event.target as HTMLButtonElement);
        buttons[(index + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length]?.focus();
      }}>
        {actions.map(item => <button type="button" key={item.id} className="menu-row w-full" disabled={item.disabled}
          onClick={() => { setOpen(false); item.onSelect?.(); }}>{item.label}</button>)}
      </div>
    </AnchoredPanel>
  </>;
}
