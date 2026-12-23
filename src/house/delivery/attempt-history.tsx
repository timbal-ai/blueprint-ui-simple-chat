import { useState } from "react";
import { ConfirmButton } from "@/house/confirm/confirm-dialog";
import { GlyphButton } from "@/house/controls/glyph-button";
import { toast } from "@/house/controls/toast";
import { StatusBadge } from "@/house/state/status-badge";
import { Check, X, Copy, Nodes, Search, FileText } from "@/house/icons";
import { JsonViewer, type JsonValue } from "@/house/controls/json-viewer";
import { dateTime, num } from "@/house/format";
import { PanelEmpty } from "@/house/layout/panel";
import { words } from "@/house/locale";
import { Frame } from "./frame";
import { confirmed, newest, type Timed } from "./model";

function CopyText({ label, value }: { label: string; value: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(words.work.delivery.hook.copied);
    } catch {
      toast.error(words.confirm.failed);
    }
  }
  return (
    <GlyphButton className="max-sm:size-11!" label={label} onClick={() => void copy()}>
      <Copy className="size-4" />
    </GlyphButton>
  );
}

function MessageBody({ value, numbered = false }: { value: string; numbered?: boolean }) {
  return (
    <pre className="json-viewer mt-2 max-h-56 overflow-y-auto rounded-lg bg-surface-sunken p-3 text-body leading-5 whitespace-pre-wrap wrap-anywhere shadow-none!">
      {value.split("\n").map((line, i) => (
        <span className="flex" key={i}>
          {numbered && (
            <span aria-hidden className="mr-3 w-6 shrink-0 text-right text-xs text-ink-secondary select-none">
              {num(i + 1)}
            </span>
          )}
          <span className="min-w-0">
            {line.split(/("(?:[^"\\]|\\.)*")/g).map((part, j, parts) =>
              j % 2 && !parts[j + 1]?.trimStart().startsWith(":") ? (
                <span className="text-(--json-string)" key={j}>
                  {part}
                </span>
              ) : (
                part
              ),
            )}
          </span>
        </span>
      ))}
    </pre>
  );
}

export interface Attempt extends Timed {
  ok: boolean;
  response: string;
  durationMs?: number;
  manual?: boolean;
  reason?: string;
}
export interface AttemptHistoryProps {
  label: string;
  eventId: string;
  request?: { created: string; endpoint: string; timeout: string; policy: string; payload: JsonValue };
  schedule?: { next: string; remaining: number; last: string };
  /** Append in sending order, including attempts within the same second. */
  attempts: readonly Attempt[];
  onRetry: (eventId: string) => void | Promise<void>;
  className?: string;
}

export function AttemptHistory({ label, eventId, request, schedule, attempts, onRetry, className }: AttemptHistoryProps) {
  const say = words.work.delivery.attempts;
  const rows = newest([...attempts].reverse());
  const latest = rows[0];
  const [sending, setSending] = useState(false);
  const { hook, log, payloadView } = words.work.delivery;
  const [search, setSearch] = useState(false);
  const payload = request ? JSON.stringify(request.payload, null, 2) : "";
  return (
    <Frame
      title={label}
      className={className}
      mark={<Nodes />}
      line={
        <>
          <code>{eventId}</code>
          {request && ` · ${dateTime(request.created)}`}
        </>
      }
      state={
        latest && (
          <StatusBadge
            tone={!sending && !latest.ok ? "warning" : "neutral"}
            progress={sending ? "partial" : latest.ok ? "complete" : "none"}
          >
            {sending ? hook.sending : latest.ok ? log.done : log.failed}
          </StatusBadge>
        )
      }
      bodyClassName="gap-4"
    >
      {!latest ? (
        <PanelEmpty>{say.empty}</PanelEmpty>
      ) : (
        <div className="grid gap-4 @2xl:grid-cols-2">
          <section className="flex flex-col gap-4 rounded-xl bg-surface-sunken p-4">
            <h3 className="flex justify-between text-heading font-medium">
              {hook.history}
              <span>{num(rows.length)}</span>
            </h3>
            <ol className="flex-1">
              {[...rows].reverse().map((row, i) => {
                const Icon = row.ok ? Check : X;
                return (
                  <li
                    key={row.id}
                    className="relative flex gap-3 pb-5 last:pb-0 before:absolute before:top-8 before:bottom-1 before:left-3.5 before:border-l before:border-dash last:before:hidden"
                  >
                    <span
                      className={`grid size-7 shrink-0 place-content-center rounded-full ${row.ok || latest.ok ? "bg-card" : "bg-(--tone-warning-chip) text-(--tone-warning-chip-on)"}`}
                    >
                      <Icon aria-label={row.ok ? log.done : log.failed} className="size-4" />
                    </span>
                    <div className="flex-1 space-y-1">
                      <p className="flex flex-wrap items-baseline justify-between gap-1">
                        <span className="text-sm font-medium">{row.label}</span>
                        <time className="text-xs text-ink-secondary" dateTime={row.at}>
                          {dateTime(row.at)}
                        </time>
                      </p>
                      <p className="text-body text-ink-secondary">{row.reason}</p>
                      <p className="text-xs">
                        {say.attempt} {num(i + 1)} · {row.manual ? hook.manual : hook.auto}
                        {row.durationMs !== undefined && ` · ${num(row.durationMs)} ms`}
                      </p>
                    </div>
                  </li>
                );
              })}
              {sending && (
                <li role="status">
                  {say.attempt} {num(rows.length + 1)} · {hook.manual} · {hook.sending}
                </li>
              )}
            </ol>
            {!latest.ok && schedule && schedule.remaining > 0 && (
              <div className="rounded-lg bg-card p-3">
                <p className="flex flex-wrap justify-between gap-1">
                  {hook.next}
                  <span>{dateTime(schedule.next)}</span>
                </p>
                <p className="text-xs text-ink-secondary">
                  {hook.remaining}: {num(schedule.remaining)} · {hook.last}: {dateTime(schedule.last)}
                </p>
              </div>
            )}
          </section>
          <section className="min-w-0 space-y-3 rounded-xl bg-surface-sunken p-4" aria-live="polite">
            <h3 className="flex flex-wrap items-baseline justify-between gap-1 text-heading font-medium">
              {say.response}
              <span className="text-xs text-ink-secondary">
                {say.attempt} {num(rows.length)} · {dateTime(latest.at)}
              </span>
            </h3>
            <div className="rounded-lg bg-card p-3">
              <div className="flex flex-wrap items-center justify-between gap-1">
                <span className="text-sm font-medium">
                  {latest.label}
                  {latest.durationMs !== undefined && (
                    <span className="text-body font-normal text-ink-secondary"> · {num(latest.durationMs)} ms</span>
                  )}
                </span>
                {(request || !latest.ok) && <CopyText value={latest.response} label={`${hook.copy} · ${say.response}`} />}
              </div>
              <MessageBody value={latest.response} />
            </div>
            {request && (
              <dl className="space-y-2 pt-2 text-body">
                {[
                  [hook.destination, request.endpoint],
                  [hook.timeout, request.timeout],
                  [hook.policy, request.policy],
                ].map(([key, value]) => (
                  <div key={key} className="flex gap-2">
                    <dt className="w-24 shrink-0 text-ink-secondary">{key}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>
        </div>
      )}
      {request && (
        <details className="rounded-xl bg-surface-sunken px-3">
          <summary className="cursor-pointer list-inside rounded-lg py-3.5 text-sm font-medium focus-visible:shadow-(--shadow-focus)">
            {hook.payload}
          </summary>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <code className="text-xs">{eventId}.json</code>
            <div className="flex gap-2">
              <GlyphButton
                className="max-sm:size-11!"
                label={search ? payloadView.source : payloadView.search}
                onClick={() => setSearch(!search)}
              >
                {search ? <FileText className="size-4" /> : <Search className="size-4" />}
              </GlyphButton>
              <CopyText value={payload} label={`${hook.copy} · ${hook.payload}`} />
            </div>
          </div>
          {search ? (
            <JsonViewer data={request.payload} className="mb-3 max-w-none! rounded-none! border-none! shadow-none!" />
          ) : (
            <div className="mb-3 rounded-xl bg-card p-2">
              <MessageBody value={payload} numbered />
            </div>
          )}
        </details>
      )}
      {latest && !latest.ok && (
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
          <p className="text-xs text-ink-secondary">
            {hook.retry}
            {schedule && schedule.remaining > 0 && ` · ${hook.next}: ${dateTime(schedule.next)}`}
          </p>
          <ConfirmButton
            key={eventId}
            act={say.retry}
            title={say.ask(eventId)}
            description={request?.endpoint}
            onConfirm={async () => {
              setSending(true);
              try {
                await confirmed(() => onRetry(eventId));
              } finally {
                setSending(false);
              }
            }}
          />
        </footer>
      )}
    </Frame>
  );
}
