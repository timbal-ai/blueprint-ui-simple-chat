import { Children, useId, useState, type ReactNode } from "react";

import { MetricStrip, type Metric } from "@/house/figures/metric-strip";
import { FieldAdder } from "@/house/record/record-fields";
import { ChevronDown, ChevronUp, TriangleAlert } from "@/house/icons";
import { AppLinks } from "@/house/layout/app-links";
import { PageState, type PageStateEmpty } from "@/house/layout/page-state";
import { PageTitle } from "@/house/layout/page-title";
import { words } from "@/house/locale";
import { ApiError } from "@/lib/api/request";
import type { ApiQuery } from "@/lib/api/use-api-query";
import { RecordLink } from "@/lib/record-link";
import { cn } from "@/lib/utils";
import { IconButton } from "@/stacks/ui/icon-button";
import { EmptyState } from "@/stacks/ui/empty-state";
import { Skeleton } from "@/stacks/ui/skeleton";

export interface RecordPageProps {
  /** The record's name, large and said once, with the house's one title piece (`PageTitle`). On a page that edits it, a `TitleField`. */
  title: ReactNode;
  /** Use h2 only when showing a preview under another page's heading. */
  headingAs?: "h1" | "h2";
  /** A glyph or a thumbnail before the title, in a 40 px tile: what kind of thing it is (a read title only). */
  media?: ReactNode;
  /** Its state, unfilled (`StateMark`), first on the line under the title. With a side column it goes at the top of the side instead. */
  state?: ReactNode;
  /** One quiet line under the title: what it is, where, whose. Values, never a sentence of help. */
  line?: ReactNode;
  /** The one thing that needs a person now, as one line under the title, in place of a stack of banners: what is wrong, then what to do. */
  notice?: ReactNode;
  /** The dense form: the three or four figures the record is read by, on one unframed line over the sections. */
  figures?: (Metric | null | false | undefined)[];
  /** The dense and technical forms: the side column, `FactsGroup`s parted by hairlines, with no card. */
  aside?: ReactNode;
  /** What happened to it, always last and unframed: `ActivityTimeline`. */
  history?: ReactNode;
  historyTitle?: string;
  /** The sections, `RecordSection`s, at most three or four before the history. */
  children: ReactNode;
  className?: string;
}

/**
 * A record's own page. With the fewest props it is the simple form, the
 * default: one column at reading width, the title large with its glyph and
 * one line under it, a few sections, the history last. `figures` and `aside`
 * make it the dense form (a line of figures, a side column of facts, the page
 * says why in its `@why`); a `TitleField` for the title, fields in its
 * sections and `FactSelect`s in its side make it the technical form, where a
 * person edits a complicated thing.
 *
 * It sits in `PageBody` (width `full`), under `ScreenHeader` with `back`,
 * `title` and the record's acts: the shell's bar carries the way back and the
 * acts, the page carries the name.
 */
export function RecordPage({ title, headingAs, media, state, line, notice, figures, aside, history, historyTitle = words.recordPage.history, children, className }: RecordPageProps) {
  const shownFigures = figures?.filter((figure): figure is Metric => Boolean(figure)) ?? [];
  // A title that is not words is a field: the page edits the record, and the shell's bar keeps its name.
  const form = typeof title === "string" ? (aside || shownFigures.length ? "dense" : "simple") : "edit";
  const lines = (
    <>
      {state || line ? (
        <div className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 text-body text-ink-secondary">
          {state}
          {line ? <span className="min-w-0">{line}</span> : null}
        </div>
      ) : null}
      {notice ? (
        <p data-tone="warning" className="mt-1 flex min-w-0 items-start gap-1.5 text-body text-ink">
          <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-tone-mark" />
          <span className="min-w-0">{notice}</span>
        </p>
      ) : null}
    </>
  );
  return (
    <div data-slot="record-page" data-form={form} data-aside={aside ? "" : undefined} className={className}>
      <header data-area="head" className="flex min-w-0 flex-col gap-6">
        {typeof title === "string" ? (
          <PageTitle title={title} media={media} as={headingAs}>
            {lines}
          </PageTitle>
        ) : (
          <div className="flex min-w-0 flex-col gap-1 pt-1.5 pb-1">
            {title}
            {lines}
          </div>
        )}
        {shownFigures.length ? <MetricStrip metrics={shownFigures} label={words.recordPage.figures} className="-mx-4" /> : null}
      </header>
      <div data-area="main" className="flex min-w-0 flex-col gap-(--record-section-gap)">
        {children}
      </div>
      {aside ? (
        <aside data-area="aside" aria-label={words.recordPage.facts} className="flex min-w-0 flex-col divide-y divide-hairline *:py-4 *:first:pt-0 *:last:pb-0">
          {aside}
        </aside>
      ) : null}
      {history ? (
        <RecordSection data-area="history" title={historyTitle} surface="none" quiet>
          {history}
        </RecordSection>
      ) : null}
    </div>
  );
}

/**
 * A record's read, said in the record's own shape: while it loads, the title
 * and the sections as grey blocks where they will land (with the side column
 * when the page has one), so the bar already keeps only the way back; a
 * record that is not there (404) says so with its way back (`missing`); any
 * other failure is `PageState`'s, with its retry.
 */
export function RecordState<T>({
  query,
  aside = false,
  sections = 3,
  missing,
  children,
}: {
  query: Pick<ApiQuery<T>, "data" | "isLoading" | "error" | "refresh">;
  /** The page has a side column. */
  aside?: boolean;
  sections?: number;
  /** What a record that is not there says, and its way back ("Back to the fleet"). */
  missing?: PageStateEmpty;
  children: (data: T) => ReactNode;
}) {
  // The failure sits in the record page's place, so the bar keeps only the way back here too.
  if (query.data === undefined && missing && query.error instanceof ApiError && query.error.status === 404) {
    return (
      <div data-slot="record-page">
        <AppLinks><EmptyState variant="no-results" className="mx-auto" title={missing.title} description={missing.description} primaryAction={missing.action} /></AppLinks>
      </div>
    );
  }
  if (query.data === undefined && !query.error) {
    return (
      <div data-slot="record-page" data-aside={aside ? "" : undefined} role="status" aria-busy="true" aria-live="polite">
        <span className="sr-only">{words.layout.loading}</span>
        <div data-area="head" className="flex flex-col gap-2 pt-1.5">
          <Skeleton shape="line" width="55%" height={30} />
          <Skeleton shape="line" width="35%" height={14} />
        </div>
        <div data-area="main" className="flex flex-col gap-(--record-section-gap)">
          {Array.from({ length: sections }, (_, index) => (
            <div key={index} className="flex flex-col gap-3">
              <Skeleton shape="line" width="30%" height={16} />
              <Skeleton shape="block" height={index === 0 ? 120 : 168} radius="var(--r-card)" />
            </div>
          ))}
        </div>
        {aside ? (
          <div data-area="aside" className="flex flex-col gap-6">
            {[0, 1, 2].map((group) => (
              <div key={group} className="flex flex-col gap-2">
                <Skeleton shape="line" width="45%" height={14} />
                <Skeleton shape="line" width="80%" height={12} />
                <Skeleton shape="line" width="65%" height={12} />
              </div>
            ))}
          </div>
        ) : null}
      </div>
    );
  }
  if (query.data === undefined) {
    return (
      <div data-slot="record-page">
        <PageState query={query}>{children}</PageState>
      </div>
    );
  }
  return <PageState query={query}>{children}</PageState>;
}

export type RecordSurface = "raised" | "sunken" | "dashed" | "none";

const SURFACE: Record<RecordSurface, string> = {
  raised: "rounded-(--r-card) bg-card shadow-(--shadow-surface)",
  sunken: "rounded-(--r-card) bg-surface-sunken",
  dashed: "rounded-(--r-card) border border-dashed border-dash",
  none: "",
};

export interface RecordFold {
  /** What the section holds, shown as chips while it is folded. */
  chips: string[];
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export interface RecordSectionProps {
  /** The section's name, over its body and outside it. Never the page's title again. Left out only where the body says what it is (the photos at the top of an editor). */
  title?: ReactNode;
  /** At most one line under the title: what the section is for, or the one value it hinges on. */
  description?: ReactNode;
  /** The section's one act, at the right of its title: an add or edit glyph, a "See all" link, a `Switch` that folds it away. */
  action?: ReactNode;
  /**
   * The body's ground. `raised`, a white card: what is read or edited (the default). `sunken`, a grey
   * well: a preview, a tray of controls. `dashed`: an empty place that can be filled. `none`: straight
   * on the page, for a list that only indexes the record and for the history.
   */
  surface?: RecordSurface;
  /** The body runs to the card's edges (`RecordRows`, a table); otherwise it has 16 of padding. */
  flush?: boolean;
  /** Folds the body away: folded, the section shows what it holds as chips, and a chip or the chevron unfolds it. */
  fold?: RecordFold;
  /** Under the body, on the page: the adders of the fields the section could have. */
  foot?: ReactNode;
  /** With no body, the section is a dashed adder ("+ Add a certificate") instead of disappearing. */
  add?: { label: string; onAdd: () => void };
  /** The history's quieter title. */
  quiet?: boolean;
  id?: string;
  "data-area"?: string;
  className?: string;
  children?: ReactNode;
}

/** One part of a record's page: its title outside, at most one line under it, its act or its fold at the right, and one body. */
export function RecordSection({ title, description, action, surface = "raised", flush = false, fold, foot, add, quiet = false, id, className, children, ...rest }: RecordSectionProps) {
  const [ownOpen, setOwnOpen] = useState(fold?.defaultOpen ?? false);
  const open = fold ? (fold.open ?? ownOpen) : true;
  const setOpen = (next: boolean) => {
    setOwnOpen(next);
    fold?.onOpenChange?.(next);
  };
  const name = typeof title === "string" ? title : words.layout.detail;
  const generated = useId();
  const bodyId = `${id ?? generated}-body`;
  const empty = Children.toArray(children).length === 0;
  // An empty group disappears (R7); one that can be filled is its dashed adder.
  if (empty && !add) return null;
  return (
    <section id={id} data-area={rest["data-area"]} aria-label={title ? name : undefined} className={cn("flex min-w-0 flex-col gap-3", className)}>
      {title ? (
      <div className="flex min-h-7 items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col">
          <h2 className={cn("text-heading font-semibold text-balance wrap-anywhere", quiet ? "text-ink-secondary" : "text-ink")}>{title}</h2>
          {description ? <p className="truncate text-body text-ink-secondary">{description}</p> : null}
        </div>
        {action || fold ? (
          <div className="-my-1 flex shrink-0 items-center gap-1">
            {action}
            {fold && !empty ? (
              <IconButton
                variant="ghost"
                size="sm"
                aria-expanded={open}
                aria-controls={bodyId}
                aria-label={open ? words.recordPage.fold(name) : words.recordPage.unfold(name)}
                onClick={() => setOpen(!open)}
              >
                {open ? <ChevronUp /> : <ChevronDown />}
              </IconButton>
            ) : null}
          </div>
        ) : null}
      </div>
      ) : null}
      {empty && add ? (
        <div className="flex rounded-(--r-card) border border-dashed border-dash p-3">
          <FieldAdder label={add.label} onAdd={add.onAdd} />
        </div>
      ) : open ? (
        children ? (
          <div id={bodyId} className={cn("min-w-0", SURFACE[surface], surface !== "none" && !flush ? "p-4" : null, surface !== "none" && flush ? "overflow-hidden" : null)}>
            {children}
          </div>
        ) : null
      ) : (
        <ul id={bodyId} className="flex flex-wrap gap-2">
          {fold?.chips.map((chip) => (
            <li key={chip} className="min-w-0">
              {/* The chevron at the title is the fold's one stop for the keyboard; a chip is a wider target for the pointer. */}
              <button
                type="button"
                tabIndex={-1}
                onClick={() => setOpen(true)}
                className="pill max-w-full outline-none"
              >
                <span className="truncate">{chip}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {foot && open ? <div className="-mt-1">{foot}</div> : null}
    </section>
  );
}

export interface RecordRow {
  id: string;
  label: ReactNode;
  /** A quiet line under the label. */
  detail?: ReactNode;
  /** What it is, at the right (or in the second column with `columns`). */
  value?: ReactNode;
  /** One small thing at the far right: a badge for the exception, a glyph button. */
  end?: ReactNode;
}

/**
 * Rows inside a section's card (`flush`), parted by hairlines: a document, a
 * payslip, a connection, a field. `columns` puts the value in a column of its
 * own after the label, as a form of fields does; otherwise it sits at the right.
 * `href` makes each row a link to what it names, on its own page (another
 * record's, a list's); `onOpen` makes it a button that opens it in place.
 */
export function RecordRows({ rows, columns = false, onOpen, href }: { rows: RecordRow[]; columns?: boolean; onOpen?: (id: string) => void; href?: (id: string) => string }) {
  return (
    <ul className="flex flex-col divide-y divide-hairline">
      {rows.map((row) => {
        const inner = (
          <>
            <span className={cn("flex min-w-0 flex-col", columns ? "w-2/5 shrink-0" : "flex-1 basis-40")}>
              <span className="text-body wrap-break-word text-ink">{row.label}</span>
              {row.detail ? <span className="text-xs wrap-break-word text-ink-secondary">{row.detail}</span> : null}
            </span>
            {columns ? (
              <>
                {row.value !== undefined ? <span className="min-w-0 flex-1 text-body wrap-anywhere text-ink-secondary tabular-nums">{row.value}</span> : null}
                {row.end ? <span className="flex shrink-0 items-center">{row.end}</span> : null}
              </>
            ) : row.value !== undefined || row.end ? (
              // The value and its badge move together when the row wraps.
              <span className="flex max-w-full min-w-0 flex-wrap items-center gap-3 text-body wrap-anywhere text-ink-secondary tabular-nums">
                {row.value}
                {row.end}
              </span>
            ) : null}
          </>
        );
        // Where the label and the value do not fit side by side, the value wraps under the label: the label is never cut for it.
        const look = cn("flex min-h-11 w-full items-center gap-x-4 gap-y-1 px-(--row-inset,1rem) py-2.5 text-left", columns ? null : "flex-wrap");
        const opens = "outline-none transition-colors duration-(--duration-quick) hover:bg-fill-hover focus-visible:bg-fill-hover focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-brand";
        return (
          <li key={row.id}>
            {href ? (
              <RecordLink to={href(row.id)} className={cn(look, opens)}>
                {inner}
              </RecordLink>
            ) : onOpen ? (
              <button type="button" onClick={() => onOpen(row.id)} className={cn(look, opens)}>
                {inner}
              </button>
            ) : (
              <div className={look}>{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
