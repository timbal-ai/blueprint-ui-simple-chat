import type { ReactNode } from "react";

import { PageBody } from "@/shell/page-body";

export interface MonitorScreenProps {
  /** One row of controls for the whole screen: the period, the segment. */
  controls?: ReactNode;
  /** Two to four `Figure`s: the numbers someone checks first. */
  vitals?: ReactNode;
  /** The one chart the screen is about. */
  primary: ReactNode;
  /** Two or three breakdowns under it, side by side from `md` up. */
  breakdowns?: ReactNode;
  /** The rows behind the numbers: a table at the foot. */
  detail?: ReactNode;
}

/**
 * Watch a system and react: the vitals, the one chart that matters, what it
 * is made of, then the rows. For a product whose first job is watching
 * (uptime, spend, a live operation), and for a `/reports` route in any
 * other product.
 *
 * @avoid The entry screen of a product whose first job is doing something:
 *   that opens on the thing being done, not on numbers about it.
 * @example
 * <MonitorScreen
 *   controls={<SegmentedControl … />}
 *   vitals={<><Figure … /><Figure … /><Figure … /></>}
 *   primary={<TrendChart … />}
 *   detail={<DataTable … />}
 * />
 */
export function MonitorScreen({ controls, vitals, primary, breakdowns, detail }: MonitorScreenProps) {
  return (
    <PageBody className="gap-8">
      {controls ? <div className="flex flex-wrap items-center gap-2">{controls}</div> : null}
      {vitals ? <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">{vitals}</div> : null}
      {primary}
      {breakdowns ? <div className="grid gap-x-10 gap-y-8 md:grid-cols-2">{breakdowns}</div> : null}
      {detail}
    </PageBody>
  );
}
