import { useState } from "react";
import { headings, monthWeeks, monthStart, shiftMonth } from "@/house/controls/calendar-days";
import { dayMonthYear, minorCurrency, monthName, num, today as now } from "@/house/format";
import { Bell, Calendar, Clock, FileText } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { RadioGroup } from "@/stacks/ui/radio-group";
import { Button } from "@/stacks/ui/button";
import type { Account, Action } from "./ledger";
import { Desk, Surface, Head, Flag } from "./finance-ui";
import { Change } from "./parts";
import { noticeWindow } from "./finance-model";

export interface RenewalNoticeWindowProps extends Account {
  contract: string;
  amount: number;
  renewal: string;
  noticeDays: number;
  clause: string;
  today?: string;
  offsets: readonly number[];
  reminder?: string | null;
  onSave: Action<string | null>;
  previewDate?: string;
}
export function RenewalNoticeWindow({
  contract,
  amount,
  renewal,
  noticeDays,
  clause,
  today = now(),
  offsets,
  reminder = null,
  onSave,
  previewDate,
  currency,
  ...desk
}: RenewalNoticeWindowProps) {
  const s = words.work.money.notice;
  const [preview, toggle] = useState(false),
    [picked, pick] = useState(reminder ?? "");
  const date = preview && previewDate ? previewDate : today;
  const { cutoff, left, choices } = noticeWindow(date, renewal, noticeDays, offsets);
  const selected = choices.some((c) => c.date === picked && picked >= date) ? picked : "";
  const first = monthStart(cutoff),
    last = monthStart(renewal);
  const events = [
    { label: s.today, value: date, Icon: Clock },
    { label: s.reminder, value: selected, Icon: Bell },
    { label: s.cutoff, value: cutoff, Icon: FileText },
    { label: s.renew, value: renewal, Icon: Calendar },
  ];
  return (
    <Desk {...desk}>
      <Surface className="space-y-5">
        <Head title={desk.label} note={`${contract} · ${minorCurrency(currency).format(amount)}`} icon={Calendar}>
          <Flag alert={left < 7}>{left < 0 ? s.expired : `${num(left)} ${s.remaining}`}</Flag>
        </Head>
        <div className="space-y-3 rounded-xl bg-surface-sunken p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-body text-ink-secondary">{s.cutoff}</h3>
              <p className="text-display font-medium tracking-tight">{dayMonthYear(cutoff)}</p>
            </div>
            {previewDate && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  toggle(!preview);
                  pick("");
                }}
              >
                {s.date} · {dayMonthYear(preview ? today : previewDate)}
              </Button>
            )}
          </div>
          <div className="grid gap-6 @2xl:grid-cols-2">
            {[first, first === last ? shiftMonth(first, 1) : last].map((month) => (
              <div key={month}>
                <div className="mb-2 text-sm font-medium">{monthName(month)}</div>
                <div className="grid grid-cols-7 text-center text-xs">
                  {headings.map((h) => (
                    <span className="py-2 text-ink-secondary" key={h.label}>
                      {h.short}
                    </span>
                  ))}
                  {monthWeeks(month)
                    .flat()
                    .map((d, i) =>
                      d ? (
                        <span
                          key={d}
                          className={cn(
                            "mx-auto grid size-8 place-items-center rounded-lg",
                            d < date && "text-ink-tertiary",
                            (d === date || d === renewal) && "ring-1 ring-ink",
                            d === cutoff && "bg-ink text-card font-medium",
                            d === selected && "bg-brand-solid text-card",
                          )}
                          style={
                            d > cutoff && d < renewal
                              ? { backgroundImage: "repeating-linear-gradient(135deg,transparent 0 3px,var(--hairline) 3px 4px)" }
                              : undefined
                          }
                        >
                          {num(Number(d.slice(-2)))}
                        </span>
                      ) : (
                        <span key={i} />
                      ),
                    )}
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-ink-secondary">{s.late}</p>
        </div>
        <div className="grid gap-6 @2xl:grid-cols-2">
          <RadioGroup
            layout="cards"
            label={s.reminder}
            description={s.delivery}
            value={selected}
            onValueChange={pick}
            options={choices.map(({ date: d, n }) => ({
              value: d,
              label: d === date ? s.now : `${num(n)} ${s.before}`,
              meta: <span className={cn("text-xs", d < date && "line-through")}>{dayMonthYear(d)}</span>,
              disabled: d < date,
            }))}
          />
          <div className="rounded-xl bg-surface-sunken p-4">
            <h3 className="mb-2 text-heading font-medium">{s.timeline}</h3>
            {events.map(({ Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 py-2">
                <span className="grid size-8 place-items-center rounded-full bg-card">
                  <Icon className="size-4" />
                </span>
                <div className="flex-1">
                  {label}
                  {label === s.cutoff && <div className="text-xs text-ink-secondary">{clause}</div>}
                </div>
                <span className="text-xs">{value ? dayMonthYear(value) : s.none}</span>
              </div>
            ))}
          </div>
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-4">
          <span className="text-ink-secondary">{reminder ? `${s.reminder} · ${dayMonthYear(reminder)}` : clause}</span>
          <Change
            primary
            label={s.set}
            disabled={!selected || selected === reminder}
            run={() => onSave(selected)}
            undo={() => onSave(reminder)}
          />
        </footer>
      </Surface>
    </Desk>
  );
}
