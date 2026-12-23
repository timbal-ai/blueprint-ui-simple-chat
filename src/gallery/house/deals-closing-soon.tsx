import { useState } from "react";
import { DealsClosingSoon } from "@/house/list/deals-closing-soon";
import { today, addDays } from "@/house/format";
import { deals, team } from "./people-data";
export default function ClosingSample() {
  const [won, set] = useState<string[]>([]);
  return (
    <DealsClosingSoon
      deals={deals.filter((d) => d.stage !== "won" && !won.includes(d.id))}
      onWon={(d, yes) => set((ids) => (yes ? [d.id, ...ids] : ids.filter((x) => x !== d.id)))}
      activity={[
        ...won.map((id) => ({ id, title: `closed ${id}`, who: team[0], at: new Date().toISOString() })),
        ...["quoted OP-580", "visited the site for OP-584", "recorded a deposit for OP-588", "opened OP-582"].map((title, i) => ({
          id: title,
          title,
          at: `${addDays(today(), i === 3 ? -1 : 0)}T0${9 - i}:23:00`,
          who: team[i],
          body: [undefined, "The entry signs need a weatherproof finish.", undefined, "Deliver proofs to the print room."][i],
        })),
      ]}
    />
  );
}
