import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { PageBody, PageFill } from "@/shell/page-body";

export interface ListDetailScreenProps {
  /** Above the list: search, filters, the button that adds a record. */
  toolbar?: ReactNode;
  /** The records: a table or a list. */
  list: ReactNode;
  /**
   * A pane for the open record, beside the list from `lg` up and in place of
   * it below. Leave it out when the record opens in a sheet: render the
   * sheet anywhere on the page instead.
   */
  detail?: ReactNode;
  /** Whether a record is open. Below `lg` the pane then takes the place of the list. */
  detailOpen?: boolean;
}

/**
 * Browse records and open one. Without `detail` it is a scrolling column
 * (toolbar, then the list) and the record opens in a sheet over it. With
 * `detail` it is a split: the list keeps its place on the left and the open
 * record fills the right, each scrolling on its own.
 *
 * @example
 * <ListDetailScreen
 *   list={<DataTable … onRowOpen={(row) => setOpenId(row.id)} toolbar={<FilterBar … />} />}
 * />
 */
export function ListDetailScreen({ toolbar, list, detail, detailOpen = false }: ListDetailScreenProps) {
  if (detail === undefined) {
    return (
      <PageBody>
        {toolbar}
        {list}
      </PageBody>
    );
  }
  return (
    <PageFill className="lg:flex-row lg:gap-4">
      <div className={cn("flex min-h-0 flex-1 flex-col gap-3 lg:max-w-md", detailOpen && "max-lg:hidden")}>
        {toolbar}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{list}</div>
      </div>
      <div className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain lg:flex-[1.6]", !detailOpen && "max-lg:hidden")}>{detail}</div>
    </PageFill>
  );
}
