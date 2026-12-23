import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { Sliders } from "@/house/icons";
import { words } from "@/house/locale";
import { cn } from "@/lib/utils";
import { SideSheet } from "@/house/controls/side-sheet";

/** Under this width of its own the frame has no room for the controls beside the chart: they open as a sheet. */
const BESIDE = 768;

/**
 * The page of a report, after the reference's admin: a row of small pills that set
 * what the numbers cover (the period, the comparison, the scope), the main
 * column (a chart over its table) and, at the right, the column of controls
 * that changes what is measured and how it is drawn. "Controls", the last
 * pill of the row, shows and hides that column.
 *
 * The frame decides by its own width, never the window's (a docked copilot
 * or a narrow frame counts): under 768 px the column of controls is a sheet
 * the pill opens.
 *
 * `controls` is drawn in the column or in the sheet: it is told which, so a
 * `ControlList` can drop its card inside the sheet (`bare`).
 */
export function ReportFrame({
  pills,
  controls,
  controlsLabel = words.report.controls,
  children,
}: {
  pills: ReactNode;
  controls: (inSheet: boolean) => ReactNode;
  controlsLabel?: string;
  children: ReactNode;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [beside, setBeside] = useState(true);
  const [shown, setShown] = useState(true);
  const [sheet, setSheet] = useState(false);
  const column = shown && beside;

  useLayoutEffect(() => {
    const el = frame.current;
    if (!el) return;
    const read = () => setBeside(el.clientWidth >= BESIDE);
    read();
    const observer = new ResizeObserver(read);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={frame} className="@container/report flex min-w-0 flex-col gap-4">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        {pills}
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {/* A toggle: on, it wears the pill's face; off, it is its word alone. With no room beside, it only opens the sheet. */}
          <button type="button" className="pill" aria-pressed={beside ? shown : undefined} onClick={() => (beside ? setShown((value) => !value) : setSheet(true))}>
            <Sliders aria-hidden />
            {controlsLabel}
          </button>
        </div>
      </div>
      {/* Three quarters for the chart and its table, a quarter for the controls, once the frame has the room; else the controls take what they need. */}
      <div className={cn("grid min-w-0 gap-4", column && "grid-cols-[minmax(0,1fr)_minmax(13rem,auto)] @5xl/report:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]")}>
        <div className="flex min-w-0 flex-col gap-4 *:max-w-none!">{children}</div>
        {column ? <div className="flex min-w-0 flex-col">{controls(false)}</div> : null}
      </div>
      {beside ? null : (
        <SideSheet open={sheet} onOpenChange={setSheet} title={controlsLabel} width={360}>
          {controls(true)}
        </SideSheet>
      )}
    </div>
  );
}
