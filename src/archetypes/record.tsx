import type { ReactNode } from "react";

import { PageBody } from "@/shell/page-body";

export interface RecordScreenProps {
  /** Under the header: the record's state and its two or three key facts, on one line. */
  summary?: ReactNode;
  /** The record's content: its sections, its editor, its line items. */
  children: ReactNode;
  /** A narrower column on the right from `lg` up: its fields, its history. Under the content below. */
  aside?: ReactNode;
}

/**
 * Work on one thing: the record is the page (its own route), with its
 * content in the main column and what describes it in a column beside. The
 * record's name and its actions go in the shell header through `ScreenHeader`.
 *
 * @avoid A record glanced at from a list: open it in a `RecordSheet` over
 *   the list instead.
 * @example
 * <RecordScreen summary={<Badge tone="warning" dot>In review</Badge>} aside={<DetailList items={fields} />}>
 *   <Surface title="Line items">…</Surface>
 * </RecordScreen>
 */
export function RecordScreen({ summary, children, aside }: RecordScreenProps) {
  return (
    <PageBody>
      {summary ? <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-secondary">{summary}</div> : null}
      <div className="flex gap-x-10 gap-y-8 max-lg:flex-col">
        <div className="flex min-w-0 flex-1 flex-col gap-6">{children}</div>
        {aside ? <aside className="flex w-full shrink-0 flex-col gap-6 lg:w-80">{aside}</aside> : null}
      </div>
    </PageBody>
  );
}
