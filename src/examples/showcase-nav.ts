import type { NavGroup } from "@/shell/nav";
import { CalendarDays, ChartBar, ClipboardCheck, Layers, LayoutGrid, MapPin, Users } from "@/ui/icons";

/** The rail rows of a showcase build: the examples, then the catalogue. */
export const SHOWCASE_NAV: NavGroup[] = [
  {
    label: "Examples",
    items: [
      { to: "/examples/approvals", label: "Approvals", icon: ClipboardCheck },
      { to: "/examples/pipeline", label: "Pipeline", icon: LayoutGrid },
      { to: "/examples/dispatch", label: "Dispatch", icon: MapPin },
      { to: "/examples/bookings", label: "Bookings", icon: CalendarDays },
      { to: "/examples/people", label: "People", icon: Users },
      { to: "/examples/reports", label: "Reports", icon: ChartBar },
    ],
  },
  {
    label: "Catalogue",
    items: [{ to: "/gallery", label: "Gallery", icon: Layers }],
  },
];
