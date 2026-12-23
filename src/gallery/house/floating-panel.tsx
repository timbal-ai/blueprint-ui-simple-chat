import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { money } from "@/house/format";
import { ChevronDown, Copy, Download, Link, Trash } from "@/house/icons";
import { FloatingPanel } from "@/house/menu/floating-panel";
import { useEscape } from "@/house/menu/use-escape";
import { StatusBadge } from "@/house/state/status-badge";
import { Button } from "@/stacks/ui/button";
import { Avatar } from "@/stacks/ui/avatar";
import { toast } from "@/house/controls/toast";

const PEOPLE = [
  { name: "Ines Varga" },
  { name: "Jun Park" },
];

/** One row of the menu: a glyph or an avatar in its slot, then the words. */
function Row({ lead, children, destructive, onSelect }: { lead: ReactNode; children: ReactNode; destructive?: boolean; onSelect: () => void }) {
  return (
    <button type="button" role="menuitem" tabIndex={-1} data-destructive={destructive || undefined} onClick={onSelect} className="menu-row">
      {lead}
      {children}
    </button>
  );
}

/**
 * A record's own menu on the house menu face, hung from its Actions button
 * by the right edge (`align="end"`): headings, glyph rows, one with a second
 * line, avatars, rules and a destructive row. The page owns focus and keys:
 * the arrows walk the rows, Escape and a click outside close it.
 */
export default function FloatingPanelSample() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const menu = useId();

  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) trigger.current?.focus();
  };
  useEscape(open, close);
  useEffect(() => {
    if (open) list.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
  }, [open]);

  const choose = (said: string) => () => {
    toast(said);
    close();
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const rows = [...(list.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];
    const at = rows.indexOf(document.activeElement as HTMLElement);
    rows[(at + (event.key === "ArrowDown" ? 1 : rows.length - 1)) % rows.length]?.focus();
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-2 text-sm">
        <span className="font-medium text-ink">INV-2141</span>
        <StatusBadge state="draft" />
        <span className="truncate text-ink-tertiary">Fernbrook · {money(4750)}</span>
      </div>
      <Button
        ref={trigger}
        variant="secondary"
        size="sm"
        trailingIcon={<ChevronDown />}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menu : undefined}
        onClick={() => (open ? close() : setOpen(true))}
      >
        Actions
      </Button>
      <FloatingPanel anchor={trigger} open={open} align="end" width={260} onOutside={() => close(false)} id={menu} label="Actions for INV-2141">
        <div ref={list} role="menu" aria-label="Actions for INV-2141" onKeyDown={onKeyDown} className="menu-list">
          <div className="menu-label">Draft INV-2141</div>
          <Row lead={<span className="menu-glyph"><Copy /></span>} onSelect={choose("INV-2141 duplicated as INV-2142")}>
            Duplicate
          </Row>
          <Row lead={<span className="menu-glyph"><Download /></span>} onSelect={choose("INV-2141.pdf downloaded")}>
            <span className="menu-text">
              <span>Download PDF</span>
              <span className="menu-sub">A4, on the studio’s letterhead</span>
            </span>
          </Row>
          <Row lead={<span className="menu-glyph"><Link /></span>} onSelect={choose("Link copied")}>
            Copy link
          </Row>
          <div role="separator" className="menu-rule" />
          <div className="menu-label">Ask to review</div>
          {PEOPLE.map((person) => (
            <Row key={person.name} lead={<Avatar name={person.name} size="xs" />} onSelect={choose(`${person.name} was asked to review INV-2141`)}>
              {person.name}
            </Row>
          ))}
          <div role="separator" className="menu-rule" />
          <Row lead={<span className="menu-glyph"><Trash /></span>} destructive onSelect={choose("Draft INV-2141 deleted")}>
            Delete draft
          </Row>
        </div>
      </FloatingPanel>
    </div>
  );
}
