import type { ReactNode } from "react";

import { PageFill } from "@/shell/page-body";

export interface ScheduleScreenProps {
  /** Above the calendar: whose calendar, filters, the button that adds an event. */
  toolbar?: ReactNode;
  /** The calendar. It gets the height that is left and scrolls inside itself. */
  children: ReactNode;
  /** A column beside the calendar from `lg` up: what is next, the open event. Hidden below. */
  aside?: ReactNode;
}

/**
 * See and change what happens when. The calendar fills the sheet; an
 * optional column beside it holds what belongs to the day in focus.
 *
 * @example
 * <ScheduleScreen>
 *   <Schedule … />
 * </ScheduleScreen>
 */
export function ScheduleScreen({ toolbar, children, aside }: ScheduleScreenProps) {
  return (
    <PageFill>
      {toolbar}
      <div className="flex min-h-0 flex-1 gap-4">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">{children}</div>
        {aside ? <aside className="min-h-0 w-72 shrink-0 overflow-y-auto overscroll-contain max-lg:hidden">{aside}</aside> : null}
      </div>
    </PageFill>
  );
}
