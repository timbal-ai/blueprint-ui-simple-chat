import { useState } from "react";

import { LOCALE, money } from "@/house/format";
import { CardListDetail } from "@/house/record/card-list-detail";
import { ValueChip } from "@/house/record/record-fields";
import { NumberInput } from "@/stacks/ui/number-input";

const LINES = [
  { id: "l1", label: "Scissor lift SL-21", detail: "Dec 22 to Jan 9", rate: 75 },
  { id: "l2", label: "Generator GN-15", detail: "Dec 22 to Dec 30", rate: 48 },
  { id: "l3", label: "Site fence, 40 panels", detail: "Dec 22 to Jan 30", rate: 22 },
];

/** A hire contract's lines and the picked line's detail, in one card; the band over both says what the lines are made of. */
export default function CardListDetailSample() {
  const [picked, setPicked] = useState("l1");
  const [lines, setLines] = useState(LINES);
  const line = lines.find((item) => item.id === picked) ?? lines[0];
  return (
    <CardListDetail
      label="Contract lines"
      items={lines.map((item) => ({ id: item.id, label: item.label, detail: item.detail, end: money(item.rate) }))}
      selected={line.id}
      onSelect={setPicked}
      head={
        <>
          <ValueChip label="Machines" values={["2"]} />
          <ValueChip label="Kit" values={["1"]} />
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-body font-medium text-ink">{line.label}</span>
          <span className="text-xs text-ink-secondary">{line.detail}</span>
        </div>
        <NumberInput key={line.id} size="sm" label="Rate" unit="a day" locale={LOCALE} min={0} value={line.rate}
          onValueChange={(rate) => setLines((old) => old.map((item) => item.id === picked ? { ...item, rate } : item))} className="max-w-44" />
      </div>
    </CardListDetail>
  );
}
