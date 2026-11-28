import { useEffect } from "react";
import { useConversations } from "@timbal-ai/timbal-react";
import { Link, useMatch } from "react-router-dom";

import { cn } from "@/lib/utils";
import { useWorkspace } from "@/lib/workspace";
import { RailLabel } from "@/shell/rail";
import { railRow, useRail } from "@/shell/rail-state";
import { conversationLabel } from "@/blocks/chat-thread/conversations";
import { Button } from "@/ui/button";
import { Skeleton } from "@/ui/skeleton";

/**
 * The workforce's recent conversations, each a route, listed in the rail under
 * the app's places. Hidden while a workforce has no history.
 */
export function RecentConversations() {
  const { closeDrawer } = useRail();
  const { workforces, workforceId, historyVersion } = useWorkspace();
  const activeId = useMatch("/chat/:conversationId")?.params.conversationId;
  const { conversations, isLoading, isLoadingMore, error, hasMore, loadMore, refresh } = useConversations({
    workforceId: workforceId ?? null,
    enabled: Boolean(workforceId),
  });

  useEffect(() => {
    if (historyVersion > 0) {
      refresh().catch((reason: unknown) => console.error("[chat] history refresh failed", reason));
    }
    // `refresh` is recreated by the hook on every render; the version is the intent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [historyVersion]);

  const pending = isLoading || (!workforceId && workforces.isLoading);
  // A workforce nobody has talked to yet has no history to label.
  if (!error && !pending && conversations.length === 0) return null;

  return (
    <section aria-label="Recent conversations" className="flex flex-col gap-(--rail-row-gap)">
      <RailLabel>Recents</RailLabel>
      {error ? (
        <div className="flex flex-col items-start gap-2 px-2 py-1">
          <p className="text-destructive">Couldn't load conversations.</p>
          <Button
            size="xs"
            onClick={() => {
              refresh().catch((reason: unknown) => console.error("[chat] history refresh failed", reason));
            }}
          >
            Try again
          </Button>
        </div>
      ) : pending ? (
        <div aria-busy className="flex flex-col gap-(--rail-row-gap)">
          {[72, 56, 64, 48, 60].map((width, index) => (
            <div key={index} className="flex h-(--rail-row-h) items-center px-2">
              <Skeleton className="h-3.5" style={{ width: `${width}%` }} />
            </div>
          ))}
        </div>
      ) : (
        <>
          {conversations.map((run) => {
            const id = String(run.id);
            const label = conversationLabel(run);
            const selected = id === activeId;
            return (
              <Link
                key={id}
                to={`/chat/${encodeURIComponent(id)}`}
                onClick={closeDrawer}
                aria-current={selected ? "page" : undefined}
                title={label}
                className={railRow({ active: selected, quiet: true })}
              >
                <span className="truncate">{label}</span>
              </Link>
            );
          })}
          {hasMore ? (
            <button
              type="button"
              disabled={isLoadingMore}
              className={cn(railRow({ quiet: true }), "text-rail-caption disabled:opacity-45")}
              onClick={() => {
                loadMore().catch((reason: unknown) => console.error("[chat] load more failed", reason));
              }}
            >
              {isLoadingMore ? "Loading…" : "Show more"}
            </button>
          ) : null}
        </>
      )}
    </section>
  );
}
