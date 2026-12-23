import type { ReactNode } from "react";

import { words } from "@/house/locale";
import { EmptyState } from "@/stacks/ui/empty-state";
import { Skeleton, SkeletonGroup } from "@/stacks/ui/skeleton";

/**
 * A row of a `SettingsGroup` for what `SettingsRow` has no variant for (a
 * person, the theme): the same padding, the words on the left, the control on
 * the right, and the control under the words when the row is too narrow.
 */
export function SettingsItem({ media, label, description, children }: { media?: ReactNode; label: string; description?: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {media}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-ink wrap-anywhere">{label}</p>
          {description ? <p className="text-sm text-ink-secondary wrap-anywhere">{description}</p> : null}
        </div>
      </div>
      <div className="ml-auto flex shrink-0 items-center">{children}</div>
    </div>
  );
}

/** The rows of a group while they load: two lines of words and the control they end in. */
export function SettingsRowsSkeleton({ rows }: { rows: number }) {
  return (
    <SkeletonGroup className="divide-y divide-hairline">
      {Array.from({ length: rows }, (_, row) => (
        <div key={row} className="flex items-center gap-6 px-5 py-4">
          <div className="flex h-10 min-w-0 flex-1 flex-col justify-center gap-2">
            <Skeleton width={row % 2 ? "28%" : "36%"} delay={row * 0.12} />
            <Skeleton width={row % 2 ? "62%" : "54%"} height={10} delay={row * 0.12} />
          </div>
          <Skeleton shape="block" width={36} height={20} radius={999} delay={row * 0.12} />
        </div>
      ))}
    </SkeletonGroup>
  );
}

/** What a group says when its data could not be read: the server's words and a way to ask again. */
export function SettingsError({ title, error, onRetry }: { title: string; error: Error; onRetry: () => void }) {
  return (
    <div className="flex justify-center px-5 py-10">
      <EmptyState variant="error" size="sm" title={title} description={error.message} primaryAction={{ label: words.settings.retry, onClick: onRetry }} />
    </div>
  );
}
