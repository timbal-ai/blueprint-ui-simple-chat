import { useState } from "react";
import { DealPipelineBoard } from "@/house/list/deal-pipeline-board";
import { deals, team } from "./people-data";
import { moneyShort, minorCurrency } from "@/house/format";
export default function ForecastSample() {
  const [items, set] = useState<readonly (typeof deals)[number][]>(deals);
  const cut = moneyShort(20000);
  return (
    <DealPipelineBoard
      deals={items}
      stages={[
        { id: "lead", label: "Prospect" },
        { id: "scope", label: "Scoping" },
        { id: "quote", label: "Quoted" },
        { id: "won", label: "Booked" },
      ]}
      wonStage="won"
      owners={team.slice(0, 4)}
      sizes={[
        { label: `< ${cut}`, minimum: 0 },
        { label: `≥ ${cut}`, minimum: 20000 * minorCurrency().unit },
      ]}
      create={(stage) => ({ stage, id: `OP-${580 + items.length}`, owner: team[0], company: "", name: "", amount: 0 })}
      onChange={set}
    />
  );
}
