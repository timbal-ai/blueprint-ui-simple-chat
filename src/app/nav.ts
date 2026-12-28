import { config } from "@/app/config";
import { BookOpen, Box, CalendarDays, ChartBar, ClipboardCheck, FileText, Forklift, Home, Layers, Settings, Tray, Truck, User, Users, Wallet, Wrench } from "@/house/icons";
import { words } from "@/house/locale";
import type { NavGroup, NavItem } from "@/shell/nav-model";

/**
 * The rail's rows, in groups: the product's places, named by its people's
 * nouns. The header takes its title from the matching row, the search finds
 * them by name, and every row is a route in `App.tsx`.
 */
export const NAV: NavGroup[] = [
  { items: [{ to: "/", label: "Home", icon: Home }] },
  ...(config.showcase
    ? [
        {
          label: "Showcase",
          items: [
            { to: "/gallery/house", label: "House shelf", icon: BookOpen },
            { to: "/gallery/components", label: "Base components", icon: Box },
          ],
        },
        // Nine first screens, each opened and dressed a different way because its work is.
        {
          label: "Example starts",
          items: [
            { to: "/gallery/starts/rental", label: "Machine hire", icon: Forklift },
            { to: "/gallery/starts/hotel", label: "Hotel repairs", icon: Wrench },
            { to: "/gallery/starts/studio", label: "Studio money", icon: ChartBar },
            { to: "/gallery/starts/clinic", label: "Clinic desk", icon: CalendarDays },
            { to: "/gallery/starts/payables", label: "Supplier payments", icon: Wallet },
            { to: "/gallery/starts/glass", label: "Glass banks", icon: Truck },
            { to: "/gallery/starts/tables", label: "Four restaurants", icon: BookOpen },
            { to: "/gallery/starts/wedding", label: "Wedding day", icon: CalendarDays },
            { to: "/gallery/starts/claims", label: "Storm claims", icon: ClipboardCheck },
          ],
        },
        // The shelf's whole-screen examples, each named as a product would name its place.
        {
          label: "Example screens",
          items: [
            { to: "/gallery/screens/orders", label: config.locale === "es" ? "Pedidos" : "Orders", icon: Tray },
            { to: "/gallery/screens/sales", label: "Sales", icon: ChartBar },
            { to: "/gallery/screens/contacts", label: "Contacts", icon: Users },
            { to: "/gallery/screens/jobs", label: "Jobs", icon: Wrench },
            { to: "/gallery/screens/visits", label: "Visits", icon: Truck },
            { to: "/gallery/screens/cover", label: "Cover", icon: CalendarDays },
            { to: "/gallery/screens/approvals", label: "Approvals", icon: ClipboardCheck },
            { to: "/gallery/screens/technician", label: "Technician", icon: User },
            { to: "/gallery/screens/payroll", label: "Payroll", icon: Wallet },
            { to: "/gallery/screens/joiners", label: "Joiners", icon: Users },
            { to: "/gallery/screens/visit-hours", label: "Visit hours", icon: ChartBar },
            { to: "/gallery/screens/fleet", label: "Fleet", icon: Forklift },
            { to: "/gallery/screens/people", label: "People", icon: Users },
            { to: "/gallery/screens/quote", label: config.locale === "es" ? "Presupuesto" : "Service quote", icon: FileText },
            { to: "/gallery/screens/projects", label: config.locale === "es" ? "Proyectos" : "Projects", icon: Layers },
            { to: "/gallery/screens/brief", label: config.locale === "es" ? "Ficha de impresión" : "Print brief", icon: FileText },
          ],
        },
      ]
    : []),
];

/** Rows pinned to the foot of the rail, above the theme and the account. */
// The settings every app starts with speak the config's language, as its page does.
export const NAV_FOOTER: NavItem[] = [{ to: "/settings", label: words.settings.title, icon: Settings }];
