import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useOptionalSession } from "@timbal-ai/timbal-react";

import { config } from "@/app/config";
import { Building, Check, LogOut, User } from "@/house/icons";
import { words } from "@/house/locale";
import { useScope } from "@/house/scope/scope-state";
import { personName } from "@/lib/person-name";
import { signOut } from "@/lib/sign-out";
import { usePresence } from "@/lib/use-presence";
import { cn } from "@/lib/utils";
import { useRail } from "@/shell/rail-state";
import { initials, WHOLE_SET } from "@/shell/scope-menu-items";
import { Avatar } from "@/stacks/ui/avatar";

const say = words.shell;

/** The menu's width and its distance from the trigger and from the window's edges (`--menu-*` in styles/chrome.css). */
const WIDTH = 300;
const OFFSET = 6;
const EDGE = 8;

interface Place {
  left: number;
  width: number;
  top?: number;
  bottom?: number;
  maxHeight: number;
  side: "top" | "bottom";
}

/**
 * The rail's foot, as the reference's store row: the scope every screen is narrowed
 * to (`config.scope`: its square of initials and its name), and one menu
 * shaped like the reference's store menu. The options in their groups, the current
 * one on the grey fill with its check; then, signed in, the person (initials,
 * name, e-mail) and "Sign out". Choosing an option narrows every scoped read
 * to it and is kept between visits (`ScopeProvider`). With no scope the row
 * is the person; with neither, there is no row.
 *
 * The menu is drawn on the body, so the rail's edge and the drawer never cut
 * it, and hangs above the row it opens from.
 */
export function ScopeMenu() {
  const scope = useScope();
  const session = useOptionalSession();
  const user = session?.user;
  const { open: railOpen, drawerOpen } = useRail();
  const [open, setOpen] = useState(false);
  const { mounted, state } = usePresence(open);
  const [place, setPlace] = useState<Place | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  /** Which row takes focus once the menu has its place. */
  const pending = useRef<"current" | "first" | "last" | null>(null);
  const typed = useRef({ text: "", at: 0 });
  const menuId = "scope-menu";

  const scoped = config.scope !== null;
  const current = scope.id ?? WHOLE_SET;
  const person = personName(user);
  // A session can bring no name and no email: the row says "Account" with a person's glyph.
  const name = scoped ? scope.label : person || say.account;

  const groups: { label?: string; items: { id: string; label: string; initials?: string }[] }[] = config.scope
    ? [
        { items: [{ id: WHOLE_SET, label: config.scope.all }] },
        ...scope.groups.map((group) => ({ label: group.label, items: group.options.map((option) => ({ ...option, initials: initials(option.label) })) })),
      ]
    : [];
  const menuRows = () => [...(card.current?.querySelectorAll<HTMLButtonElement>(".menu-row") ?? [])];

  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) trigger.current?.focus({ preventScroll: true });
  };

  // The rail folding or the drawer closing takes the row away: the menu goes with it.
  useEffect(() => setOpen(false), [railOpen, drawerOpen]);

  useLayoutEffect(() => {
    if (!open) return;
    const measure = () => {
      const rect = trigger.current?.getBoundingClientRect();
      if (!rect) return;
      const vw = document.documentElement.clientWidth || window.innerWidth;
      const vh = window.innerHeight;
      const width = Math.min(WIDTH, vw - EDGE * 2);
      // Its ring sits a pixel outside the row's edge, as the reference's does.
      const left = Math.min(Math.max(rect.left - 1, EDGE), vw - EDGE - width);
      const above = rect.top - OFFSET - EDGE;
      const below = vh - rect.bottom - OFFSET - EDGE;
      setPlace(
        above >= Math.min(240, below) || above >= below
          ? { left, width, bottom: vh - rect.top + OFFSET, maxHeight: above, side: "top" }
          : { left, width, top: rect.bottom + OFFSET, maxHeight: below, side: "bottom" },
      );
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [open]);

  // Focus moves into the menu as it opens: the chosen option, or the first or last row from the arrows.
  useEffect(() => {
    const want = pending.current;
    if (!open || !place || !want) return;
    pending.current = null;
    const list = [...(card.current?.querySelectorAll<HTMLButtonElement>(".menu-row") ?? [])];
    const target = want === "current" ? (card.current?.querySelector<HTMLButtonElement>(".menu-row[data-current]") ?? list[0]) : want === "first" ? list[0] : list[list.length - 1];
    target?.focus({ preventScroll: true });
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const down = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target || card.current?.contains(target) || trigger.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("pointerdown", down, true);
    return () => document.removeEventListener("pointerdown", down, true);
  }, [open]);

  const show = (at: "current" | "first" | "last") => {
    pending.current = at;
    setOpen(true);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const list = menuRows();
    const at = list.indexOf(document.activeElement as HTMLButtonElement);
    const go = (index: number) => list[(index + list.length) % list.length]?.focus({ preventScroll: true });
    switch (event.key) {
      case "Escape":
        event.preventDefault();
        event.stopPropagation();
        close(true);
        return;
      case "Tab":
        close(false);
        return;
      case "ArrowDown":
        event.preventDefault();
        go(at + 1);
        return;
      case "ArrowUp":
        event.preventDefault();
        go(at < 0 ? list.length - 1 : at - 1);
        return;
      case "Home":
        event.preventDefault();
        go(0);
        return;
      case "End":
        event.preventDefault();
        go(list.length - 1);
        return;
    }
    // Type-ahead: the next row whose name starts with what was typed in the last half second.
    if (event.key.length !== 1 || event.metaKey || event.ctrlKey || event.altKey) return;
    const t = typed.current;
    t.text = event.timeStamp - t.at > 500 ? event.key.toLowerCase() : t.text + event.key.toLowerCase();
    t.at = event.timeStamp;
    for (let k = 1; k <= list.length; k++) {
      const index = (at + (t.text.length === 1 ? k : k - 1) + list.length) % list.length;
      if (list[index]?.textContent?.trim().toLowerCase().startsWith(t.text)) return go(index);
    }
  };

  const style: CSSProperties | undefined = place
    ? {
        left: place.left,
        width: place.width,
        top: place.top,
        bottom: place.bottom,
        maxHeight: place.maxHeight,
        "--menu-origin": place.side === "top" ? "bottom left" : "top left",
      } as CSSProperties
    : undefined;

  if (!scoped && !user) return null;

  const row = (props: { id: string; role: "menuitemradio" | "menuitem"; checked?: boolean; onSelect: () => void; children: ReactNode }) => {
    return (
      <button
        key={props.id}
        type="button"
        role={props.role}
        aria-checked={props.role === "menuitemradio" ? Boolean(props.checked) : undefined}
        data-current={props.checked || undefined}
        tabIndex={-1}
        onClick={props.onSelect}
        onPointerMove={(event) => event.currentTarget.focus({ preventScroll: true })}
        className="menu-row"
      >
        {props.children}
      </button>
    );
  };

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={scoped ? say.scope(name) : say.account}
        onClick={() => (open ? close(false) : show("current"))}
        onKeyDown={(event) => {
          if (open || (event.key !== "ArrowDown" && event.key !== "ArrowUp")) return;
          event.preventDefault();
          show(event.key === "ArrowDown" ? "first" : "last");
        }}
        className="flex h-(--rail-row-h) min-w-0 flex-1 items-center gap-1.5 rounded-(--rail-row-radius) pr-1 pl-1.25 text-left text-(length:--rail-row-text) leading-5 font-medium text-rail-ink outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) hover:bg-sidebar-accent focus-visible:shadow-(--rail-focus) active:bg-(--rail-pressed) aria-expanded:bg-sidebar-accent"
      >
        <span className="grid size-5 shrink-0 place-items-center rounded-(--rail-avatar-radius) bg-rail-avatar text-(length:--rail-avatar-text) leading-none font-semibold text-rail-ink-active">
          {scoped && !scope.id ? <Building className="size-3" /> : scoped || person ? initials(name) : <User className="size-3" />}
        </span>
        <span className="min-w-0 flex-1 truncate">{name}</span>
      </button>

      {mounted
        ? createPortal(
            <div
              ref={card}
              id={menuId}
              role="menu"
              aria-label={scoped ? say.scopeAndAccount : say.account}
              data-state={place ? state : "closed"}
              data-side={place?.side ?? "top"}
              style={style}
              onKeyDown={onKeyDown}
              className={cn("menu-card menu-pop fixed z-60", !place && "invisible")}
            >
              <div className="menu-list">
                {groups.map((group, g) => (
                  <div key={group.label ?? g} role="group" aria-label={group.label} className="contents">
                    {group.label ? <div role="presentation" className="menu-label">{group.label}</div> : null}
                    {group.items.map((item) =>
                      row({
                        id: item.id,
                        role: "menuitemradio",
                        checked: item.id === current,
                        onSelect: () => {
                          scope.set(item.id === WHOLE_SET ? null : item.id);
                          close(true);
                        },
                        children: (
                          <>
                            <span aria-hidden className="menu-avatar">
                              {item.initials ?? <Building className="size-3.5" />}
                            </span>
                            <span className="menu-text">
                              <span>{item.label}</span>
                            </span>
                            {item.id === current ? (
                              <span aria-hidden className="menu-check">
                                <Check />
                              </span>
                            ) : null}
                          </>
                        ),
                      }),
                    )}
                  </div>
                ))}
                {user ? (
                  <>
                    {groups.length ? <div role="separator" className="menu-rule" /> : null}
                    <div role="presentation" className="flex items-center gap-2 px-2.5 py-1.5">
                      <Avatar name={person || undefined} size="xs" shape="square" />
                      <span className="menu-text">
                        <span className="font-semibold">{person || say.account}</span>
                        {user.user_name && user.user_email ? <span className="menu-sub">{user.user_email}</span> : null}
                      </span>
                    </div>
                    {row({
                      id: "sign-out",
                      role: "menuitem",
                      onSelect: () => signOut(session),
                      children: (
                        <>
                          <span aria-hidden className="menu-glyph">
                            <LogOut />
                          </span>
                          <span className="menu-text">
                            <span>{say.signOut}</span>
                          </span>
                        </>
                      ),
                    })}
                  </>
                ) : null}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
