import type { ReactNode } from "react";

import { ChevronDown } from "@/house/icons";
import { DropdownMenu, type DropdownMenuProps } from "@/house/controls/dropdown-menu";

/**
 * A pill that opens a menu: a saved view, a comparison, a filter. Its words
 * say what is chosen now. It is the house `DropdownMenu` with the pill's
 * face (`.pill` in `styles/chrome.css`) in place of its own trigger.
 */
export function PillMenu({ label, ...menu }: Omit<DropdownMenuProps, "trigger" | "triggerClassName"> & { label: ReactNode }) {
  return (
    <DropdownMenu
      {...menu}
      triggerClassName="pill"
      trigger={
        <>
          <span className="min-w-0 truncate">{label}</span>
          <ChevronDown aria-hidden />
        </>
      }
    />
  );
}
