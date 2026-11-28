import { createContext, useCallback, useContext } from "react";

export interface ScreenHeaderValues {
  title?: string;
  description?: string;
}

export interface ScreenHeaderState {
  values: ScreenHeaderValues | null;
  setValues: (values: ScreenHeaderValues | null) => void;
  actionsSlot: HTMLElement | null;
  setActionsSlot: (element: HTMLElement | null) => void;
}

export const ScreenHeaderContext = createContext<ScreenHeaderState | null>(null);

/** What the shell header reads: the page's overrides and the ref for its actions slot. */
export function useScreenHeaderState() {
  const context = useContext(ScreenHeaderContext);
  const setActionsSlot = context?.setActionsSlot;
  const slotRef = useCallback((element: HTMLElement | null) => setActionsSlot?.(element), [setActionsSlot]);
  return { values: context?.values ?? null, slotRef };
}
