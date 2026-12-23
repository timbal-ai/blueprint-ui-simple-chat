import { createContext, useCallback, useContext } from "react";
import { useLocation } from "react-router-dom";

import { config } from "@/app/config";
import { activeNavItem } from "@/shell/nav-model";

export interface ScreenHeaderBack {
  /** The route of the place this screen belongs to: the list a record was opened from. */
  to: string;
  /** That place's name, as the rail says it. */
  label: string;
  /** Group navigation and a record's compact actions after its title on a phone. */
  groupControls?: boolean;
}

export interface ScreenHeaderValues {
  title?: string;
  description?: string;
  back?: ScreenHeaderBack;
  /** What the title means or how it is computed, behind an «i» after it: a report's definition. */
  hint?: string;
}

export interface ScreenHeaderState {
  values: ScreenHeaderValues | null;
  setValues: (values: ScreenHeaderValues | null) => void;
  actionsSlot: HTMLElement | null;
  setActionsSlot: (element: HTMLElement | null) => void;
  /** Where a page's status floats in the header: the bar of unsaved changes. */
  statusSlot: HTMLElement | null;
  setStatusSlot: (element: HTMLElement | null) => void;
}

export const ScreenHeaderContext = createContext<ScreenHeaderState | null>(null);

/** What the shell header reads: the page's overrides and the ref for its actions slot. */
export function useScreenHeaderState() {
  const context = useContext(ScreenHeaderContext);
  const setActionsSlot = context?.setActionsSlot;
  const slotRef = useCallback((element: HTMLElement | null) => setActionsSlot?.(element), [setActionsSlot]);
  const setStatusSlot = context?.setStatusSlot;
  const statusRef = useCallback((element: HTMLElement | null) => setStatusSlot?.(element), [setStatusSlot]);
  return { values: context?.values ?? null, slotRef, statusRef };
}

/**
 * The screen's title, the same in both of the header's forms: the page's own
 * (a record's name), else its rail row's label, else the app's name.
 */
export function useScreenTitle() {
  const { pathname } = useLocation();
  const context = useContext(ScreenHeaderContext);
  return context?.values?.title ?? activeNavItem(pathname)?.label ?? config.name;
}
