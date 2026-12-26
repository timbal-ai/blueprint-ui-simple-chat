import { Fragment, useDeferredValue, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";

import { config } from "@/app/config";
import { useOptionalCopilot } from "@/house/agent/copilot-state";
import { EnterKey, FileText, FilterLines, MessageSquare, RecentClock, Search, X } from "@/house/icons";
import { words } from "@/house/locale";
import { useRecentSearches } from "@/house/search/search-recents";
import { SearchContext, type SearchPlace, type SearchResponse } from "@/house/search/search-state";
import { useApiQuery } from "@/lib/api/use-api-query";
import { usePresence } from "@/lib/use-presence";
import { safeHref } from "@/lib/safe-url";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/stacks/ui/empty-state";
import { Skeleton } from "@/stacks/ui/skeleton";

/** A kind of result (`config.search.kinds`), or the rail's places. */
type Kind = string;
const PLACE = "place";
const say = words.search;

/** The kinds the search answers with, and the rail's places: one chip each. With no search route, places alone need no chips. */
const KINDS: { id: Kind; label: string }[] = config.search.path ? [...config.search.kinds, { id: PLACE, label: say.pages }] : [];
const KIND_OF = new Map(config.search.kinds.map((kind) => [kind.id, kind]));
const PLACEHOLDER = config.copilot ? say.placeholderAsk(config.copilot.name) : config.search.path ? say.placeholderFind : say.placeholder;

/** The reference's palette leaves room for the list whatever it holds; on a phone it is the screen. */
const PALETTE_OUT_MS = 170;

interface Entry {
  id: string;
  label: string;
  detail?: string;
  icon: ReactNode;
  /** What a row does: Enter or a click. */
  run: () => void;
  /** A recent search fills the field and keeps the palette open. */
  stays?: boolean;
}

interface Section {
  id: string;
  label?: string;
  action?: { label: string; onClick: () => void };
  entries: Entry[];
}

const fold = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

/**
 * One box for the whole app, on ⌘K and from the rail: any record by its name
 * or number (`GET <config.search.path>?q=`, grouped by `config.search.kinds`),
 * any place of the rail (`places`), and, for anything that is a question, the
 * copilot.
 *
 * Drawn after the reference's search: a large card over a dimmed page, the field
 * with a filter glyph, a chip per kind it can find (a chip narrows the list
 * to that kind), the person's recent searches on this device, the rows with
 * the menus' fill, and a foot that says what Enter does. The arrows move,
 * Enter opens, Escape closes and focus goes back where it was.
 */
export function SearchProvider({ places: rail, children }: { places: SearchPlace[]; children: ReactNode }) {
  const navigate = useNavigate();
  const copilot = useOptionalCopilot();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<Kind | null>(null);
  const [kinds, setKinds] = useState(true);
  const { recents, remember, clear } = useRecentSearches();
  const term = useDeferredValue(query.trim());
  const path = config.search.path;
  const searching = open && Boolean(path) && term.length >= 2 && kind !== PLACE;
  const search = useApiQuery<SearchResponse>(searching ? `${path}?q=${encodeURIComponent(term)}` : null);

  // ⌘K / Ctrl+K anywhere opens it, and closes it again.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) return;
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      setOpen((value) => !value);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const sections = useMemo<Section[]>(() => {
    const terms = fold(query.trim()).split(/\s+/).filter(Boolean);
    const go = (to: string) => () => {
      if (query.trim()) remember(query);
      setOpen(false);
      navigate(to);
    };
    const places: Section = {
      id: "places",
      label: say.pages,
      entries: rail
        .filter((item) => terms.every((word) => fold(item.label).includes(word)))
        .map((item) => ({ id: `nav:${item.to}`, label: item.label, icon: <item.icon />, run: go(item.to) })),
    };

    if (!terms.length) {
      const recent: Section = {
        id: "recents",
        label: say.recents,
        action: { label: say.clearRecents, onClick: clear },
        entries: recents.map((text) => ({ id: `recent:${text}`, label: text, icon: <RecentClock />, stays: true, run: () => setQuery(text) })),
      };
      if (kind === PLACE) return [places];
      return recent.entries.length ? [recent] : kind ? [] : [places];
    }

    const out: Section[] = [];
    if (kind !== PLACE && copilot && config.copilot) {
      out.push({
        id: "ask",
        entries: [
          {
            id: "ask",
            label: say.ask(config.copilot.name),
            detail: `“${query.trim()}”`,
            icon: <MessageSquare />,
            run: () => {
              remember(query);
              setOpen(false);
              copilot.ask(query.trim());
            },
          },
        ],
      });
    }
    if (kind !== PLACE) {
      const found = new Map<string, Section>();
      for (const result of search.data?.results ?? []) {
        // An address from the API is data: only one this app may follow becomes a row.
        const to = safeHref(result.href);
        if (!to || (kind && result.type !== kind)) continue;
        const meta = KIND_OF.get(result.type) ?? { label: say.results, icon: FileText };
        const section = found.get(meta.label) ?? { id: meta.label, label: meta.label, entries: [] };
        section.entries.push({ id: `${result.type}:${result.id}`, label: result.title, detail: result.subtitle, icon: <meta.icon />, run: go(to) });
        found.set(meta.label, section);
      }
      out.push(...found.values());
    }
    if (!kind || kind === PLACE) out.push(places);
    return out.filter((section) => section.entries.length);
  }, [query, kind, recents, rail, search.data, navigate, copilot, remember, clear]);

  const value = useMemo(() => ({ open, setOpen }), [open]);
  const waiting = searching && search.isLoading && !search.data;

  return (
    <SearchContext.Provider value={value}>
      {children}
      <SearchPalette
        open={open}
        onClose={() => setOpen(false)}
        query={query}
        onQuery={setQuery}
        kind={kind}
        onKind={setKind}
        kinds={kinds && KINDS.length > 0}
        onKinds={() => {
          setKinds(!kinds);
          setKind(null);
        }}
        sections={sections}
        waiting={waiting}
        failed={searching && search.error ? search.refresh : null}
        onClosed={() => {
          setQuery("");
          setKind(null);
        }}
      />
    </SearchContext.Provider>
  );
}

function SearchPalette({
  open,
  onClose,
  query,
  onQuery,
  kind,
  onKind,
  kinds,
  onKinds,
  sections,
  waiting,
  failed,
  onClosed,
}: {
  open: boolean;
  onClose: () => void;
  query: string;
  onQuery: (query: string) => void;
  kind: Kind | null;
  onKind: (kind: Kind | null) => void;
  kinds: boolean;
  onKinds: () => void;
  sections: Section[];
  waiting: boolean;
  failed: (() => void) | null;
  onClosed: () => void;
}) {
  const { mounted, state } = usePresence(open, PALETTE_OUT_MS);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const closed = useRef(onClosed);
  const [active, setActive] = useState<string | null>(null);
  const uid = useId();
  const optionId = (id: string) => `${uid}-${id.replace(/[^\w-]/g, "_")}`;

  const flat = sections.flatMap((section) => section.entries);
  // The first result leads; with none, the first row (the question, a recent search).
  const fallback = flat.find((entry) => entry.id !== "ask") ?? flat[0];
  const current = flat.find((entry) => entry.id === active) ?? fallback;

  // The dialog opens in the top layer, so the page under it is out of reach, and hands focus back when it has gone.
  useEffect(() => {
    if (!mounted) return;
    const element = dialog.current;
    if (element && !element.open) {
      opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      element.showModal();
      input.current?.focus();
    }
  }, [mounted]);
  useEffect(() => {
    closed.current = onClosed;
  });
  useEffect(() => {
    if (mounted) return;
    closed.current();
    const element = opener.current;
    opener.current = null;
    if (element?.isConnected) element.focus({ preventScroll: true });
  }, [mounted]);

  useEffect(() => setActive(null), [query, kind]);
  useEffect(() => {
    if (current && open) document.getElementById(optionId(current.id))?.scrollIntoView({ block: "nearest" });
  });

  if (!mounted) return null;

  const move = (step: 1 | -1) => {
    if (!flat.length) return;
    const at = current ? flat.indexOf(current) : -1;
    setActive(flat[(at + step + flat.length) % flat.length].id);
  };
  const run = (entry: Entry | undefined) => {
    if (!entry) return;
    entry.run();
    if (entry.stays) input.current?.focus();
  };

  const found = sections.some((section) => section.id !== "ask" && section.id !== "recents");
  const empty = !waiting && !failed && query.trim().length >= 2 && !found;
  // With the question offered, the question is the answer: nothing else matched is a line under it, not a "nothing".
  const asked = sections.some((section) => section.id === "ask");

  return (
    <dialog
      ref={dialog}
      aria-label={say.label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 text-ink backdrop:bg-transparent"
    >
      <div data-slot="palette-scrim" data-state={state} aria-hidden className="fixed inset-0" onClick={onClose} />
      <div className="pointer-events-none relative flex h-full items-start justify-center sm:px-4 sm:pt-(--palette-top)">
        <div
          data-slot="palette"
          data-state={state}
          className="pointer-events-auto flex h-full w-full flex-col overflow-hidden bg-(--menu-bg) shadow-(--menu-shadow) sm:h-auto sm:max-w-(--palette-width) sm:rounded-(--palette-radius)"
        >
          <div data-slot="palette-field">
            <Search aria-hidden className="size-4 shrink-0 text-(--menu-glyph)" />
            <input
              ref={input}
              value={query}
              onChange={(event) => onQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing) return;
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                  event.preventDefault();
                  move(event.key === "ArrowDown" ? 1 : -1);
                } else if (event.key === "Enter") {
                  event.preventDefault();
                  run(current);
                }
              }}
              placeholder={PLACEHOLDER}
              role="combobox"
              aria-expanded="true"
              aria-controls={`${uid}-list`}
              aria-autocomplete="list"
              aria-activedescendant={current ? optionId(current.id) : undefined}
              aria-label={say.label}
              autoComplete="off"
              spellCheck={false}
              className="h-full min-w-0 flex-1 bg-transparent text-(--menu-ink) outline-none"
            />
            {KINDS.length ? (
              <button
                type="button"
                aria-label={say.filterKinds}
                aria-pressed={kinds}
                onClick={onKinds}
                className="grid size-7 shrink-0 place-items-center rounded-full text-(--menu-glyph) outline-none transition-colors duration-(--duration-quick) hover:bg-(--menu-hover) focus-visible:shadow-(--shadow-focus) active:bg-(--menu-pressed)"
              >
                <FilterLines className="size-4" />
              </button>
            ) : null}
            {/* A phone has no Escape key, and the palette is its whole screen. */}
            <button
              type="button"
              aria-label={say.close}
              onClick={onClose}
              className="grid size-7 shrink-0 place-items-center rounded-full text-(--menu-glyph) outline-none transition-colors duration-(--duration-quick) hover:bg-(--menu-hover) focus-visible:shadow-(--shadow-focus) active:bg-(--menu-pressed) sm:hidden"
            >
              <X className="size-4" />
            </button>
          </div>
          <div aria-hidden className="h-px shrink-0 bg-(--menu-rule)" />

          <div id={`${uid}-list`} role="listbox" aria-label={say.results} className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain p-(--palette-pad) sm:h-(--palette-body-h) sm:flex-none">
            {kinds ? (
              <div role="group" aria-label={say.kind} className="mb-2 flex shrink-0 flex-wrap gap-2">
                {KINDS.map((option) => {
                  const on = kind === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => {
                        onKind(on ? null : option.id);
                        input.current?.focus();
                      }}
                      className={cn(
                        "inline-flex h-(--palette-chip-h) items-center rounded-(--palette-chip-radius) px-(--palette-chip-px) text-(length:--menu-text) leading-5 outline-none transition-colors duration-(--duration-quick) focus-visible:shadow-(--shadow-focus)",
                        on ? "bg-(--palette-chip-on) text-(--palette-chip-on-ink)" : "bg-(--palette-chip-bg) text-(--menu-ink) hover:bg-(--menu-current)",
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            ) : null}

            {failed ? (
              <EmptyState
                variant="error"
                size="sm"
                title={say.failed}
                description={say.failedText}
                primaryAction={{ label: say.retry, onClick: failed }}
                className="my-auto self-center"
              />
            ) : null}

            {sections.map((section) => (
              <Fragment key={section.id}>
                <div role="group" aria-label={section.label} className="flex shrink-0 flex-col">
                  {section.label ? (
                    <div role="presentation" className="flex h-6.5 items-center justify-between pr-2 pl-0.75">
                      <span className="text-(length:--menu-small) leading-4 font-semibold text-(--menu-ink-secondary)">{section.label}</span>
                      {section.action ? (
                        <button
                          type="button"
                          onClick={() => {
                            section.action?.onClick();
                            input.current?.focus();
                          }}
                          className="rounded-sm text-(length:--menu-text) leading-5 text-(--palette-link) outline-none hover:underline focus-visible:shadow-(--shadow-focus)"
                        >
                          {section.action.label}
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                  {section.entries.map((entry) => {
                    const on = entry === current;
                    return (
                      <div
                        key={entry.id}
                        id={optionId(entry.id)}
                        role="option"
                        aria-selected={on}
                        onPointerMove={() => entry.id !== active && setActive(entry.id)}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => run(entry)}
                        className={cn(
                          "flex h-(--palette-row-h) shrink-0 cursor-default items-center gap-(--palette-row-gap) rounded-(--menu-row-radius) px-(--palette-row-px) text-(length:--menu-text) leading-5 text-(--menu-ink) select-none",
                          on && "bg-(--menu-hover)",
                        )}
                      >
                        <span aria-hidden className="grid size-4.5 shrink-0 place-items-center text-(--menu-ink) *:size-4.5">
                          {entry.icon}
                        </span>
                        <span className="min-w-0 shrink truncate">{entry.label}</span>
                        {entry.detail ? <span className="min-w-0 flex-1 truncate text-(--menu-ink-secondary)">{entry.detail}</span> : null}
                      </div>
                    );
                  })}
                </div>
                {waiting && section.id === "ask" ? (
                  <div role="status" aria-label={say.searching} className="flex shrink-0 flex-col">
                    {[216, 272, 184, 240].map((width) => (
                      <div key={width} className="flex h-(--palette-row-h) items-center gap-(--palette-row-gap) px-(--palette-row-px)">
                        <Skeleton shape="circle" width={18} height={18} />
                        <Skeleton shape="line" width={width} />
                      </div>
                    ))}
                  </div>
                ) : null}
              </Fragment>
            ))}

            {empty && asked ? (
              <div role="status" className="flex h-(--palette-row-h) shrink-0 items-center gap-(--palette-row-gap) px-(--palette-row-px) text-(length:--menu-small) leading-4 text-(--menu-ink-secondary)">
                <span aria-hidden className="size-4.5 shrink-0" />
                {say.noneFound(Boolean(config.search.path))}
              </div>
            ) : null}
            {empty && !asked ? (
              <EmptyState
                variant="no-results"
                size="sm"
                title={say.noMatch(query.trim())}
                description={say.noMatchText(Boolean(config.search.path))}
                className="my-auto self-center"
              />
            ) : null}
          </div>

          <div aria-hidden className="h-px shrink-0 bg-(--menu-rule)" />
          <div className="flex h-(--palette-foot-h) shrink-0 items-center justify-end gap-1.75 px-3.5">
            <span className={cn("text-(length:--menu-small) leading-4", current ? "text-(--menu-ink-secondary)" : "text-(--palette-placeholder)")}>{current?.stays ? say.find : say.open}</span>
            <kbd aria-hidden className="grid h-4.5 w-5 place-items-center rounded-(--palette-key-radius) bg-(--palette-key-bg) text-(--menu-ink-secondary)">
              <EnterKey className="size-3.5" />
            </kbd>
          </div>
        </div>
      </div>
    </dialog>
  );
}
