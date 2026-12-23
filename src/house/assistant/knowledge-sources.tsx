import { dateTime } from "@/house/format";
import { words } from "@/house/locale";
import { safeHref } from "@/lib/safe-url";
import { Button } from "@/stacks/ui/button";
import { useAction, type Choice } from "./actions";
import { Empty, Surface } from "./parts";

export interface KnowledgeSource extends Choice {
  state: "ready" | "syncing" | "failed";
  at?: string;
  topics: readonly string[];
  href?: string;
}

export interface KnowledgeSourcesProps {
  label: string;
  sources: readonly KnowledgeSource[];
  onRetry: (id: string) => void | Promise<void>;
  className?: string;
}

export function KnowledgeSources({ label, sources, onRetry, className }: KnowledgeSourcesProps) {
  const say = words.work.assistant.knowledge;
  const { run, busy } = useAction();
  return (
    <Surface label={label} className={className}>
      <h2 className="text-heading font-medium">{label}</h2>
      {!sources.length && <Empty />}
      <ul className="mt-2 divide-y divide-hairline">
        {sources.map((source) => {
          const safeLink = safeHref(source.href);
          return (
            <li key={source.id} className="flex items-start justify-between gap-3 py-3 last:pb-0">
              <div>
                {safeLink ? <a href={safeLink} className="font-medium underline-offset-2 hover:underline">{source.label}</a> : <p className="font-medium">{source.label}</p>}
                <p className="text-xs text-ink-secondary">
                  <span className={source.state === "failed" ? "text-destructive" : undefined}>{say[source.state]}</span>
                  {source.at && ` · ${dateTime(source.at)}`}
                </p>
                {source.topics.length > 0 && (
                  <details className="mt-1">
                    <summary className="cursor-pointer text-ink-secondary max-sm:leading-11">{say.learned}</summary>
                    <ul className="list-disc space-y-1 pt-1 pl-5">{source.topics.map((topic, i) => <li key={i}>{topic}</li>)}</ul>
                  </details>
                )}
              </div>
              {source.state === "failed" && <Button size="sm" variant="secondary" disabled={busy} onClick={() => void run(() => onRetry(source.id))}>{say.retry}</Button>}
            </li>
          );
        })}
      </ul>
    </Surface>
  );
}
