import type { NavGroup } from "@/shell/nav";
import { ChartBar, Layers } from "@/ui/icons";

/** The rail rows of a showcase build: the examples, then the catalogue. */
export const SHOWCASE_NAV: NavGroup[] = [
  {
    label: "Examples",
    items: [{ to: "/examples/reports", label: "Reports", icon: ChartBar }],
  },
  {
    label: "Catalogue",
    items: [{ to: "/gallery", label: "Gallery", icon: Layers }],
  },
];
