import { GlyphButton } from "@/house/controls/glyph-button";
import { useState } from "react";
import { addDays, dayMonth, num, today } from "@/house/format";
import { Meter } from "@/house/figures/marks";
import { words } from "@/house/locale";
import { Checkbox } from "@/stacks/ui/checkbox";
import { Input } from "@/stacks/ui/input";
import { Button } from "@/stacks/ui/button";
import { Search, X } from "@/house/icons";
import { NoticeTitle, Caption, StartLayout } from "./start-layout";
import { documentMatches, type SearchDocument } from "./recovery-model";
import { useAction } from "./model";

export interface NoResultsProps {
  title: string;
  description: string;
  documents: SearchDocument[];
  initialQuery?: string;
  initialKind?: string;
  recent: string[];
  onOpen: (document: SearchDocument) => void | Promise<void>;
}
export function NoResults({ title, description, documents, initialQuery = "", initialKind = "", recent, onOpen }: NoResultsProps) {
  const t = words.work.access.start;
  const hint = words.work.access.recoveryHints;
  const [query, setQuery] = useState(initialQuery);
  const [kind, choose] = useState(initialKind);
  const [archive, include] = useState(false);
  const [month, limit] = useState(true);
  const { run } = useAction();
  const since = month ? addDays(today(), -30) : "";
  const { text, visible, typed, results, related, hits } = documentMatches(documents, query, kind, archive, since);
  const counts = [text.length, visible.length, typed.length, results.length];
  const labels = [t.contains, archive ? t.archive : hint.live, kind || t.all, since ? `${hint.date} ${dayMonth(since)}` : t.found];
  const row = (doc: SearchDocument, near = false) => (
    <button
      key={doc.id}
      className="flex w-full items-center gap-3 rounded-lg py-2 text-left hover:bg-fill"
      onClick={() => void run(() => onOpen(doc))}
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-fill">{doc.kind[0]}</span>
      <span className="flex-1">
        <span className="text-sm font-medium text-ink">{doc.title}</span>
        <span className="block text-xs text-ink-secondary">
          {doc.kind} · {doc.owner} · {dayMonth(doc.date)}
        </span>
      </span>
      {near && (
        <span className="text-xs text-ink-secondary">
          {t.contains} “{hits(doc)[0]}”
        </span>
      )}
    </button>
  );
  return (
    <StartLayout
      side={
        <>
          <p className="text-heading font-medium">{t.scope}</p>
          <Checkbox
            checked={month}
            onCheckedChange={limit}
            label={t.recent}
            description={`${month ? hint.hidden : hint.extra} · ${num(typed.filter((x) => x.date < addDays(today(), -30)).length)}`}
          />
          <Checkbox
            checked={archive}
            onCheckedChange={include}
            label={t.archive}
            description={`${hint.extra} · ${num(text.filter((x) => x.archived && (!kind || x.kind === kind) && x.date >= since).length)}`}
          />
          <div className="grid gap-3 border-y border-hairline py-4">
            {t.narrowing}
            {counts.map((n, i) => (
              <div key={i}>
                <p className="mb-1 flex justify-between text-xs text-ink-secondary">
                  {labels[i]}
                  <span>{num(n)}</span>
                </p>
                <Meter value={n / (text.length || 1)} className="w-full" />
              </div>
            ))}
          </div>
          <div>
            {t.opened}
            {recent.map((id) => documents.find((d) => d.id === id)).map((d) => d && row(d))}
          </div>
        </>
      }
    >
      <Caption title={title} detail={description} />
      <Input aria-label={title} value={query} onValueChange={setQuery} />
      <div className="flex flex-wrap gap-2 border-b border-hairline pb-4">
        {["", ...new Set(documents.map((d) => d.kind))].map((k) => (
          <Button
            size="sm"
            variant="outline"
            aria-pressed={kind === k}
            className="aria-pressed:ring-1 aria-pressed:ring-brand"
            key={k}
            onClick={() => choose(k)}
          >
            {k || t.all} · {num(visible.filter((d) => (!k || d.kind === k) && d.date >= since).length)}
          </Button>
        ))}
      </div>
      <p role="status" className="text-xs text-ink-secondary">
        {t.found} · {num(results.length)} / {num(documents.length)}
      </p>
      {!results.length && (
        <NoticeTitle
          icon={<Search />}
          title={`${t.missing} “${query}”`}
          detail={text.length ? words.work.access.finish.filtered : words.work.access.finish.none}
        />
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          disabled={!kind && archive && !month}
          onClick={() => {
            choose("");
            include(true);
            limit(false);
          }}
        >
          {t.clear} · {num(text.length)}
        </Button>
        <GlyphButton label={t.reset} disabled={!query} onClick={() => setQuery("")}>
          <X />
        </GlyphButton>
      </div>
      <div>
        {results.length
          ? results.map((d) => row(d))
          : related.length > 0 && (
              <>
                {t.related}
                {related.map((d) => row(d, true))}
              </>
            )}
      </div>
    </StartLayout>
  );
}
