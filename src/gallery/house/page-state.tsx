import { useState } from "react";

import { addDays, day, today } from "@/house/format";
import { Panel } from "@/house/layout/panel";
import { PageState } from "@/house/layout/page-state";
import type { ApiQuery } from "@/lib/api/use-api-query";
import { Avatar } from "@/stacks/ui/avatar";
import { SegmentedControl } from "@/house/controls/segmented-control";
import { toast } from "@/house/controls/toast";

interface Shift {
  id: string;
  person: string;
  role: string;
  day: string;
  hours: string;
}

type Mode = "loading" | "error" | "empty" | "ready";

const now = today();
const SHIFTS: Shift[] = [
  { id: "s1", person: "Mara Ellison", role: "Front desk", day: now, hours: "08:00–14:00" },
  { id: "s2", person: "Tomas Reyes", role: "Print room", day: now, hours: "10:00–18:00" },
  { id: "s3", person: "Ines Varga", role: "Front desk", day: addDays(now, 1), hours: "14:00–20:00" },
  { id: "s4", person: "Jun Park", role: "Print room", day: addDays(now, 1), hours: "08:00–16:00" },
];

const MODES = [
  { value: "loading", label: "Loading" },
  { value: "error", label: "Error" },
  { value: "empty", label: "Empty" },
  { value: "ready", label: "Ready" },
];

/** A read in each of its four states, written by hand: `useApiQuery` returns the same four fields. */
function queryFor(mode: Mode, refresh: () => void): Pick<ApiQuery<Shift[]>, "data" | "isLoading" | "error" | "refresh"> {
  if (mode === "loading") return { data: undefined, isLoading: true, error: null, refresh };
  if (mode === "error") return { data: undefined, isLoading: false, error: new Error("The shifts service did not answer."), refresh };
  return { data: mode === "empty" ? [] : SHIFTS, isLoading: false, error: null, refresh };
}

/**
 * The shifts of a team through `PageState`, inside the panel that holds them
 * so the frame never jumps: the switch sets the read to loading (the boxes),
 * failed (Retry tries again and lands on the list), empty (the first use with
 * its action) or ready (the list the page writes).
 */
export default function PageStateSample() {
  const [mode, setMode] = useState<Mode>("ready");
  const query = queryFor(mode, () => {
    toast("Reading the shifts again");
    setMode("ready");
  });

  return (
    <div className="flex flex-col gap-4">
      <SegmentedControl aria-label="State of the read" size="sm" options={MODES} value={mode} onValueChange={(next) => setMode(next as Mode)} className="self-start" />
      {/* The frame stays put: only its body is the skeleton, the error, the first use or the list. */}
      <Panel title="Shifts">
        <PageState
          query={query}
          skeleton={{ bands: [{ height: 186 }] }}
          empty={{ title: "No shifts planned", description: "Shifts you plan for the team show here.", action: { label: "Plan a shift", onClick: () => toast("A new shift would open here") } }}
          isEmpty={(shifts) => shifts.length === 0}
        >
          {(shifts) => (
            <ul className="flex flex-col divide-y divide-hairline border-t border-hairline">
              {shifts.map((shift) => (
                <li key={shift.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                  <Avatar name={shift.person} size="xs" />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-ink">{shift.person}</span>
                    <span className="truncate text-xs text-ink-tertiary">{shift.role}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end">
                    <span className="text-ink tabular-nums">{shift.hours}</span>
                    <span className="text-xs text-ink-tertiary">{day(shift.day)}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </PageState>
      </Panel>
    </div>
  );
}
