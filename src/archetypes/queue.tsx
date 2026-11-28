import type { ReactNode } from "react";

import { PageBody } from "@/shell/page-body";

export interface QueueScreenProps {
  /** Above the queue: whose queue, a filter. Often nothing. */
  toolbar?: ReactNode;
  /** What needs attention, most urgent first: an `ActionList`. */
  children: ReactNode;
}

/**
 * Work through what needs attention. One readable column of groups, each
 * row a thing and its verb, so the screen empties as the work gets done.
 * The entry screen of a product with several modules where the day starts
 * with "what is waiting for me".
 *
 * @avoid Browsing: that is `ListDetailScreen`. Numbers about the queue: the
 *   count is already in each group's header.
 * @example
 * <QueueScreen>
 *   <ActionList groups={groups} empty={{ title: "Nothing needs you right now" }} />
 * </QueueScreen>
 */
export function QueueScreen({ toolbar, children }: QueueScreenProps) {
  return (
    <PageBody width="reading">
      {toolbar}
      {children}
    </PageBody>
  );
}
