import type { ReactNode } from "react";
import { TabsOverflow, type OverflowTab } from "@/house/controls/tabs-overflow";
import { dayMonthYear, num } from "@/house/format";
import { Calendar, Link, MapPin, MessageSquare, ShieldCheck } from "@/house/icons";
import { words } from "@/house/locale";
import { safeHref } from "@/lib/safe-url";
import { cn } from "@/lib/utils";
import { Avatar } from "@/stacks/ui/avatar";
import { Button } from "@/stacks/ui/button";
import { recordFace, useRecordAction, type Action } from "./record-actions";

export interface ProfileHeaderProps {
  name: string;
  handle: string;
  verified?: boolean;
  cover?: ReactNode;
  bio: string;
  location?: string;
  link?: { href: string; label: string };
  joined: string;
  /** Followers excluding the current viewer. */
  otherFollowers: number;
  following: boolean;
  onFollowChange: Action<boolean>;
  onMessage: Action;
  stats?: readonly { label: string; value: number }[];
  tabs: readonly OverflowTab[];
  className?: string;
}

export function ProfileHeader(p: ProfileHeaderProps) {
  const t = words.parts.datagrid.profile;
  const follow = useRecordAction();
  const message = useRecordAction();
  return <section aria-label={p.name} className={cn(recordFace, "max-w-2xl", p.className)}>
    <div className="h-28 overflow-hidden rounded-t-(--r-card) bg-surface-sunken sm:h-36">{p.cover}</div>
    <div className="space-y-3 px-4 pb-4 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <Avatar name={p.name} size="xl" className="-mt-7 ring-4 ring-card" />
        <div className="mt-2 flex flex-wrap gap-2">
          <Button variant="outline" leadingIcon={<MessageSquare />} disabled={message.busy} onClick={() => void message.run(p.onMessage)}>{t.message}</Button>
          <Button className="min-w-22" variant={p.following ? "outline" : "primary"} aria-pressed={p.following} disabled={follow.busy}
            onClick={() => void follow.run(() => p.onFollowChange(!p.following),
              () => p.onFollowChange(p.following), p.following ? t.stopped : t.following)}>{p.following ? t.following : t.follow}</Button>
        </div>
      </div>
      <div><h3 className="flex items-center gap-1 text-heading font-medium">{p.name}
        {p.verified && <ShieldCheck role="img" aria-label={t.verified} className="size-4 text-brand-ink" />}</h3>
        <p className="text-ink-secondary">{p.handle}</p>
      </div>
      <p className="text-sm">{p.bio}</p>
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-ink-secondary [&_svg]:size-4">
        {p.location && <span className="flex items-center gap-1"><MapPin />{p.location}</span>}
        {p.link && safeHref(p.link.href) && <a className="flex items-center gap-1 hover:underline" href={safeHref(p.link.href) ?? undefined}><Link />{p.link.label}</a>}
        <span className="flex items-center gap-1"><Calendar />{t.joined} {dayMonthYear(p.joined)}</span>
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-1">
        {[{ label: t.followers, value: p.otherFollowers + Number(p.following) }, ...p.stats ?? []].map(stat =>
          <span key={stat.label} className="text-ink-secondary"><span className="font-medium text-ink">{num(stat.value)}</span> {stat.label}</span>)}
      </div>
      {p.tabs.length > 0 && <TabsOverflow items={p.tabs} label={p.name} />}
    </div>
  </section>;
}
