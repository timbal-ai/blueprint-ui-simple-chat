import { GlyphButton } from "@/house/controls/glyph-button";
import { CopySheets } from "@/house/icons";
import { StatusBadge } from "@/house/state/status-badge";
import type { ReactNode } from "react";
import { dateTime, num, time } from "@/house/format";
import { toast } from "@/house/controls/toast";
import { PageState } from "@/house/layout/page-state";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { TriangleAlert } from "@/house/icons";
import { NoticeTitle, Caption, StartLayout } from "./start-layout";
import { useAction, type Action } from "./model";

export interface ReadAttempt {
  id: string;
  at: string;
  result: string;
  ms: number;
}
export interface LoadErrorProps<T> {
  title: string;
  description: string;
  problem: string;
  explanation: string;
  service: string;
  health: string;
  attempts: ReadAttempt[];
  snapshot?: { saved: string; data: T };
  onRetry: Action;
  children: (data: T) => ReactNode;
}
export function LoadError<T>({
  title,
  description,
  problem,
  explanation,
  service,
  health,
  attempts,
  snapshot,
  onRetry,
  children,
}: LoadErrorProps<T>) {
  const t = words.work.access.start;
  const { busy, run } = useAction();
  const latest = attempts.at(-1);
  const info = [
    [t.id, latest?.id ?? "—"],
    [t.result, latest?.result ?? problem],
    [t.service, service],
    [t.health, health],
    [t.time, latest ? dateTime(latest.at) : "—"],
  ];
  function copy(text: string) {
    void run(async () => {
      await navigator.clipboard.writeText(text);
      toast.success(t.copied);
    });
  }
  const retry = () => void run(onRetry);
  return (
    <StartLayout
      side={
        <>
          <p className="text-heading font-medium">{t.support}</p>
          {info.map(([label, value], i) => (
            <div key={label}>
              <p className="mb-1 text-xs text-ink-secondary">{label}</p>
              {i === 0 && latest ? (
                <span className="flex items-center gap-1">
                  {value}
                  <GlyphButton variant="ghost" size="sm" label={`${t.copyInfo} · ${value}`} onClick={() => copy(value)}>
                    <CopySheets />
                  </GlyphButton>
                </span>
              ) : (
                value
              )}
            </div>
          ))}
          <div className="mt-auto grid gap-2 border-t border-hairline pt-4">
            {t.history}
            {attempts.map((a, i) => (
              <div key={a.id} className="flex justify-between gap-2 text-xs">
                <span>
                  {num(i + 1)} · {time(a.at)}
                </span>
                <span>
                  {a.result} · {num(a.ms)} ms
                </span>
              </div>
            ))}
          </div>
        </>
      }
    >
      <Caption title={title} detail={description} />
      <div role="alert">
        <NoticeTitle icon={<TriangleAlert />} title={problem} detail={explanation} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button loading={busy} onClick={retry}>
          {t.retry}
        </Button>
        <GlyphButton label={t.copyInfo} onClick={() => copy(info.map((row) => row.join(": ")).join("\n"))}>
          <CopySheets />
        </GlyphButton>
      </div>
      {snapshot && (
        <div>
          <p className="mb-2 text-xs text-ink-secondary">
            <StatusBadge tone="warning">{words.work.access.finish.stale}</StatusBadge> {t.stale} · {dateTime(snapshot.saved)}
          </p>
          <PageState query={{ data: snapshot.data, error: null, isLoading: false, refresh: retry }}>{children}</PageState>
        </div>
      )}
    </StartLayout>
  );
}
