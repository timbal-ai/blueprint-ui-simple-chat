import { time } from "@/house/format";
import { words } from "@/house/locale";
import { Button } from "@/stacks/ui/button";
import { useAction, type Choice } from "./actions";
import { byDay, type Notice } from "./model";
import { Empty, Options, Surface } from "./parts";

export type { Notice } from "./model";
export interface NotificationsInboxProps {
  kinds: readonly Choice[];
  notices: readonly Notice[];
  /** Silence future notifications without hiding the history. */
  muted: readonly string[];
  onMute: (ids: readonly string[]) => void | Promise<void>;
  onRead: (id: string, read: boolean) => void | Promise<void>;
  className?: string;
}

export function NotificationsInbox({ kinds, notices, muted, onMute, onRead, className }: NotificationsInboxProps) {
  const say = words.work.assistant.notices;
  const { run, busy } = useAction();
  const groups = byDay(notices);
  return (
    <Surface label={say.settings} className={className}>
      <div className="grid gap-5 @2xl:grid-cols-3">
        <div className="min-w-0 space-y-4 @2xl:col-span-2">
          {!groups.length && <Empty />}
          {groups.map(([day, rows]) => (
            <section key={day}>
              <h3 className="mb-1 font-medium">{day}</h3>
              <ul className="divide-y divide-hairline">
                {rows.map((item) => (
                  <li key={item.id} className="flex flex-wrap items-center justify-between gap-x-2 py-2">
                    <div className="min-w-32 flex-1">
                      <p className="flex flex-wrap items-center gap-1.5 text-xs text-ink-secondary">
                        {!item.read && <span className="size-1.5 rounded-full bg-brand" />}
                        {kinds.find(({ id }) => id === item.kind)?.label ?? item.kind} · {time(item.at)}
                        {muted.includes(item.kind) && ` · ${say.muted}`}
                      </p>
                      <p className={item.read ? "text-ink-secondary" : undefined}>{item.text}</p>
                    </div>
                    <Button size="sm" variant="ghost" disabled={busy}
                      onClick={() => void run(() => onRead(item.id, !item.read), words.work.assistant.actions.saved, () => onRead(item.id, item.read))}>
                      {item.read ? say.unread : say.read}
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <fieldset disabled={busy} className="min-w-0 border-hairline max-@2xl:border-t max-@2xl:pt-3 @2xl:border-l @2xl:pl-4">
          <Options label={say.mute} items={kinds} value={muted} change={(ids) => void run(() => onMute(ids), words.work.assistant.actions.saved, () => onMute(muted))} />
        </fieldset>
      </div>
    </Surface>
  );
}
