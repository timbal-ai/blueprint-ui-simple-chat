import type { ReactNode } from "react";
import { AgentSteps, type AgentStepsProps } from "@/house/live/agent-steps";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { Button } from "@/stacks/ui/button";
import { Checkbox } from "@/stacks/ui/checkbox";
import { useAction, type Action } from "./actions";
import { Empty, Surface } from "./parts";

export interface ChangedFile {
  path: string;
  diff: string;
  reviewed: boolean;
}

export interface AgentWorkspaceProps {
  run: AgentStepsProps;
  thread?: ReactNode;
  files: readonly ChangedFile[];
  /** A trusted preview component bound to the current build, never generated HTML. */
  preview: ReactNode;
  onRefresh: Action;
  onReview: (path: string, reviewed: boolean) => void | Promise<void>;
  className?: string;
}

export function AgentWorkspace({ run, thread, files, preview, onRefresh, onReview, className }: AgentWorkspaceProps) {
  const say = words.work.assistant.workspace;
  const action = useAction();
  return (
    <section aria-label={run.title} className={cn("@container min-w-0", className)}>
      <div className="grid items-start gap-4 @2xl:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <div className="max-sm:[&_button]:size-11 [&_.bg-success-chip]:bg-transparent [&_.bg-success-chip]:text-ink-secondary">
            <AgentSteps {...run} />
          </div>
          {thread}
        </div>
        <Surface label={say.files}>
          <h3 className="mb-2 text-heading font-medium">{say.files}</h3>
          {!files.length && <Empty />}
          {files.map(({ path, diff, reviewed }) => (
            <details key={path} className="border-t border-hairline">
              <summary className="min-h-11 cursor-pointer py-3">{path}{reviewed && <span className="ml-2 text-xs text-ink-secondary">{say.reviewed}</span>}</summary>
              <pre className="rounded-lg bg-surface-sunken p-3 text-xs whitespace-pre-wrap">{diff}</pre>
              <label className="flex min-h-11 cursor-pointer items-center gap-2">
                <Checkbox checked={reviewed} disabled={action.busy} onCheckedChange={(value) => void action.run(() => onReview(path, value), say.changed, () => onReview(path, reviewed))} />
                {say.reviewed}
              </label>
            </details>
          ))}
          <div className="mb-3 flex items-center justify-between gap-2 border-t border-hairline pt-3">
            <h3 className="text-heading font-medium">{say.preview}</h3>
            <Button size="sm" variant="outline" disabled={action.busy} onClick={() => void action.run(onRefresh)}>{say.refresh}</Button>
          </div>
          <div aria-live="polite" className="min-w-0">{preview}</div>
        </Surface>
      </div>
    </section>
  );
}
