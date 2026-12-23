import { minutes, num, pct } from "@/house/format";
import { InfoTip } from "@/house/layout/info-tip";
import { Panel } from "@/house/layout/panel";

const FIGURES = [
  {
    label: "First reply",
    value: minutes(102),
    how: "The median time from a ticket opening to the first reply written by a person, in working hours (9 to 18, Monday to Friday). Automatic replies do not count.",
  },
  {
    label: "Solved on first reply",
    value: pct(0.38),
    how: "Tickets closed with no message after the first reply, out of every ticket solved this month.",
  },
  {
    label: "Backlog",
    value: num(46),
    how: "Open and waiting tickets at 9:00 today. Drafts and tickets snoozed past today are left out.",
  },
];

/**
 * The «i» beside each figure's label: how the figure is computed, in the
 * house's tooltip card, one hover or one Tab away. The figures stay bare.
 */
export default function InfoTipSample() {
  return (
    <Panel title="Support this month" className="mx-auto w-full max-w-3xl">
      <dl className="grid gap-4 px-4 pb-4 @2xl/page:grid-cols-3">
        {FIGURES.map((figure) => (
          <div key={figure.label} className="flex flex-col gap-1">
            <dt className="flex items-center gap-1 text-xs text-ink-secondary">
              {figure.label}
              <InfoTip label={figure.label}>{figure.how}</InfoTip>
            </dt>
            <dd className="text-2xl text-ink tabular-nums">{figure.value}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}
