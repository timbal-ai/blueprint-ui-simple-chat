import { createContext, useCallback, useContext } from "react";

export interface PageHeaderValues {
  title?: string;
  description?: string;
}

export interface PageHeaderState {
  values: PageHeaderValues | null;
  setValues: (values: PageHeaderValues | null) => void;
  actionsSlot: HTMLElement | null;
  setActionsSlot: (element: HTMLElement | null) => void;
}

export const PageHeaderContext = createContext<PageHeaderState | null>(null);

/** What the shell header reads: the page's overrides and the ref for its actions slot. */
export function usePageHeaderState() {
  const context = useContext(PageHeaderContext);
  const setActionsSlot = context?.setActionsSlot;
  const slotRef = useCallback((element: HTMLElement | null) => setActionsSlot?.(element), [setActionsSlot]);
  return { values: context?.values ?? null, slotRef };
}
