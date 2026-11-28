import { useContext, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { ScreenHeaderContext, type ScreenHeaderValues } from "@/shell/screen-header-state";

/**
 * Page → shell header channel. The shell owns the one header on a routed page
 * (title, one line of live values, actions on the right); a page never prints
 * its own heading. When the header has to say something only the page knows,
 * the page renders `ScreenHeader` anywhere in its tree, with a `description`
 * (one line of live values) and its `actions` (the page's own buttons).
 *
 * `title` / `description` travel as strings through state; `actions` are
 * portalled into the header's slot, so the page keeps owning their handlers.
 *
 * It is not called `PageHeader` on purpose: the runtime package exports a
 * `PageHeader` of its own (a heading printed in the page), and the platform's
 * lint asks any file that uses that name for the padding this shell already
 * gives every page.
 */
export function ScreenHeaderProvider({ children }: { children: ReactNode }) {
  const [values, setValues] = useState<ScreenHeaderValues | null>(null);
  const [actionsSlot, setActionsSlot] = useState<HTMLElement | null>(null);
  const state = useMemo(() => ({ values, setValues, actionsSlot, setActionsSlot }), [values, actionsSlot]);
  return <ScreenHeaderContext.Provider value={state}>{children}</ScreenHeaderContext.Provider>;
}

export function ScreenHeader({ title, description, actions }: ScreenHeaderValues & { actions?: ReactNode }) {
  const context = useContext(ScreenHeaderContext);
  const setValues = context?.setValues;

  useLayoutEffect(() => {
    if (!setValues) return;
    setValues(title === undefined && description === undefined ? null : { title, description });
    return () => setValues(null);
  }, [setValues, title, description]);

  if (!context?.actionsSlot || actions === undefined || actions === null) return null;
  return createPortal(actions, context.actionsSlot);
}
