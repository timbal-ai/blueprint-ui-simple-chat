import type { ReactNode } from "react";

import { Truncated } from "@/house/layout/truncated";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import "@/styles/start-page.css";

export interface NextTurn {
  id: string;
  title: string;
  /** Why it waits, in one grey line. */
  note?: string;
}

/**
 * One matter at a time, for the `turn` opening of `StartPage`: the case that comes first takes the middle of the page
 * with its evidence and its answers, and the ones behind it wait in a line at the side. When it is settled the page
 * passes the next one. For cases that are decided one by one and in order; many alike, compared in a table, are `TablePanel`'s.
 */
export function StartTurn({ title, lead, answers, next, onPick, children, className }: {
  /** The case: whose it is and what they ask. */
  title: string;
  /** The one figure or sentence the answer turns on. */
  lead?: ReactNode;
  /** The answers, the usual one last: `Button`, or `ConfirmButton` where it cannot be undone. */
  answers: ReactNode;
  /** What waits behind it, in order. */
  next: readonly NextTurn[];
  /** Takes another one out of turn. */
  onPick: (id: string) => void;
  /** The evidence: a photo, the lines, the plan, the history. */
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("start-turn", className)}>
      <article aria-label={title} className="flex min-w-0 flex-col rounded-(--r-card) bg-card shadow-(--shadow-surface)">
        <header className="flex min-w-0 flex-col gap-1 px-6 pt-6">
          <h2 className="text-2xl font-semibold text-balance text-ink-strong">{title}</h2>
          {lead ? <p className="text-heading text-pretty text-ink-secondary">{lead}</p> : null}
        </header>
        <div className="flex min-w-0 flex-1 flex-col gap-6 p-6">{children}</div>
        <footer className="flex flex-wrap justify-end gap-2 border-t border-hairline px-6 py-4">{answers}</footer>
      </article>
      {next.length ? (
        <nav aria-label={words.agent.nextInLine} className="flex min-w-0 flex-col gap-1">
          <p className="px-3 pb-1 text-body font-medium text-ink-secondary">{words.agent.nextInLine}</p>
          {next.map((item) => (
            <button key={item.id} type="button" onClick={() => onPick(item.id)} className="flex min-w-0 flex-col items-stretch rounded-xl px-3 py-2 text-left text-body outline-none hover:bg-fill-hover focus-visible:shadow-(--shadow-focus)">
              <Truncated text={item.title} className="text-ink" />
              {item.note ? <Truncated text={item.note} className="text-ink-secondary" /> : null}
            </button>
          ))}
        </nav>
      ) : null}
    </div>
  );
}
