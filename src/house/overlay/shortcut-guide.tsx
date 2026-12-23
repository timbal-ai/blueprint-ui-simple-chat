import { Fragment, useEffect, useRef, useState } from "react";
import { Dialog } from "@/house/controls/dialog";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { Search } from "@/house/icons";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { Input } from "@/stacks/ui/input";
import { chord, matchesKey, matchingKeys, type ShortcutGroup } from "./keys";
import "@/styles/overlay.css";

export type { ShortcutGroup, Shortcut } from "./keys";

export function ShortcutGuide({ groups }: { groups: readonly ShortcutGroup[] }) {
  const text = words.parts.windows.shortcuts;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [mac, setMac] = useState(() => typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform));
  const [active, setActive] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const visible = matchingKeys(groups, query, mac);
  function show() { setQuery(""); setActive(""); setOpen(true); }
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);
  useEffect(() => {
    let timer: number;
    let recent: KeyboardEvent[] = [];
    function key(event: KeyboardEvent) {
      if (event.isComposing || event.repeat || event.defaultPrevented) return;
      const editing = event.target instanceof Element && event.target.closest("input,textarea,[contenteditable=true]");
      if (!open) {
        if (!editing && event.key === "?" && !document.querySelector("dialog[open]")) {
          event.preventDefault();
          show();
        }
        return;
      }
      if (["Shift", "Meta", "Control", "Alt", "Tab", "Escape"].includes(event.key)) return;
      recent.push(event);
      const hit = groups.flatMap(group => group.items).find(({ keys }) => keys.length > 0 && recent.length >= keys.length &&
        keys.every((part, i) => matchesKey(part, recent[recent.length - keys.length + i], mac)));
      if (hit) {
        if (!editing || event.altKey || event.ctrlKey || event.metaKey) event.preventDefault();
        setActive(hit.keys.join(" "));
      }
      clearTimeout(timer);
      timer = window.setTimeout(() => { recent = []; setActive(""); }, 850);
    }
    document.addEventListener("keydown", key, true);
    return () => { clearTimeout(timer); document.removeEventListener("keydown", key, true); };
  }, [groups, open, mac]);
  return <>
    <Button variant="secondary" aria-keyshortcuts="?" onClick={show}>{text.title}</Button>
    <Dialog open={open} onOpenChange={setOpen} title={text.title}
      footer={<SegmentedControl size="sm" aria-label={text.system} options={[{ value: "mac", label: text.mac }, { value: "pc", label: text.pc }]}
        value={mac ? "mac" : "pc"} onValueChange={v => setMac(v === "mac")} />}>
      <Input ref={input} aria-label={text.search} leadingIcon={<Search />} placeholder={text.search} value={query} onValueChange={setQuery} />
      <div className="window-keys overflow-y-auto overscroll-contain">
        {!visible.length && <p role="status" className="py-4 text-center text-body text-ink-secondary">{words.controls.empty}</p>}
        {visible.map(group => <section key={group.label} className="mb-3 last:mb-0">
          <h3 className="mb-1 text-xs text-ink-secondary">{group.label}</h3>
          {group.items.map(({ label, keys }) => {
            const start = label.toLocaleLowerCase().indexOf(query.trim().toLocaleLowerCase());
            const end = start + query.trim().length;
            return <div key={label} data-active={active === keys.join(" ") || undefined}
              className="flex min-h-9 items-center justify-between gap-3 rounded-lg py-1 text-body data-active:bg-fill">
              <span>{start < 0 || !query.trim() ? label : <>{label.slice(0, start)}<mark className="bg-fill text-ink underline">{label.slice(start, end)}</mark>{label.slice(end)}</>}</span>
              <span className="flex flex-wrap items-center justify-end gap-1">
                {keys.map((key, i) => <Fragment key={i}>
                  {i > 0 && <span className="text-xs text-ink-secondary">{text.then}</span>}
                  {chord(key, mac).map((part, j) => <kbd key={j} className="window-key">{part}</kbd>)}
                </Fragment>)}
              </span>
            </div>;
          })}
        </section>)}
      </div>
    </Dialog>
  </>;
}
