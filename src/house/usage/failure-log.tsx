import { useState } from "react";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { time } from "@/house/format";
import { words } from "@/house/locale";
import { Figure, type FigureProps } from "./figure";

export type Outcome = { id: string; label: string; at: string } & ({ failed: true; reason: string } | { failed: false });

export function FailureLog({ entries, subject, ...props }: FigureProps & { entries: readonly Outcome[]; subject: string }) {
  const { outcomes: say, common } = words.work.usage;
  const [filter, set] = useState("failed");
  const shown = entries.filter((entry) => filter === "all" || entry.failed);
  const status = (item: Outcome) => (item.failed ? <span className="text-destructive">{say.failed}</span> : say.success);
  return (
    <Figure
      {...props}
      action={
        <SegmentedControl
          className="max-sm:h-13 max-sm:*:min-h-11 max-sm:*:min-w-11"
          aria-label={say.status}
          value={filter}
          onValueChange={set}
          options={[
            { value: "all", label: common.all },
            { value: "failed", label: say.failed },
          ]}
        />
      }
    >
      {!shown.length ? (
        entries.length ? (
          say.none
        ) : (
          common.none
        )
      ) : (
        <>
          <table className="hidden w-full text-left @xl:table">
            <thead>
              <tr>
                {[say.time, subject, say.status, say.reason].map((name) => (
                  <th scope="col" className="pb-2 pr-3 text-xs font-medium text-ink-secondary" key={name}>
                    {name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((item) => (
                <tr key={item.id} className="border-t border-hairline">
                  <td className="py-3 pr-3 whitespace-nowrap">{time(item.at)}</td>
                  <th scope="row" className="pr-3 font-medium">
                    {item.label}
                  </th>
                  <td className="pr-3">{status(item)}</td>
                  <td>{item.failed ? item.reason : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="divide-y divide-hairline @xl:hidden">
            {shown.map((item) => (
              <li key={item.id} className="space-y-1 py-3">
                <p className="flex justify-between gap-2">
                  <span className="font-medium">{item.label}</span>
                  {status(item)}
                </p>
                {item.failed && <p>{item.reason}</p>}
                <p className="text-xs text-ink-secondary">{time(item.at)}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </Figure>
  );
}
