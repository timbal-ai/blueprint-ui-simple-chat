import type { ReactNode } from "react";

import { PageFill } from "@/shell/page-body";

export interface MapListScreenProps {
  /** Above both: filters, a date, the view's actions. */
  toolbar?: ReactNode;
  /** The places as a list. A fixed column beside the map; under it on a phone. */
  list: ReactNode;
  /** The map. It takes the room that is left. */
  map: ReactNode;
}

/**
 * Find something by where it is. The list and the map sit side by side and
 * share one selection; on a phone the map takes the top of the screen and
 * the list scrolls under it.
 *
 * @example
 * <MapListScreen
 *   list={<PlaceList … selectedId={id} onSelect={setId} />}
 *   map={<PlaceMap … selectedId={id} onSelect={setId} />}
 * />
 */
export function MapListScreen({ toolbar, list, map }: MapListScreenProps) {
  return (
    <PageFill>
      {toolbar}
      <div className="flex min-h-0 flex-1 gap-3 max-md:flex-col-reverse">
        <div className="flex min-h-0 w-80 shrink-0 flex-col max-md:w-full max-md:flex-1">{list}</div>
        <div className="flex min-h-0 flex-1 flex-col max-md:h-[42dvh] max-md:flex-none">{map}</div>
      </div>
    </PageFill>
  );
}
