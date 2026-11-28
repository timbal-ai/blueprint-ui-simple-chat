import { useContext, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { PageHeaderContext, type PageHeaderValues } from "@/shell/page-header-state";

/**
 * Page → shell header channel. The shell owns the one header on a routed page
 * (title, one line of live values, actions on the right); a page never prints
 * its own heading. When the header has to say something only the page knows,
 * the page renders `PageHeader` anywhere in its tree, with a `description`
 * (one line of live values) and its `actions` (the page's own buttons).
 *
 * `title` / `description` travel as strings through state; `actions` are
 * portalled into the header's slot, so the page keeps owning their handlers.
 */
export function PageHeaderProvider({ children }: { children: ReactNode }) {
  const [values, setValues] = useState<PageHeaderValues | null>(null);
  const [actionsSlot, setActionsSlot] = useState<HTMLElement | null>(null);
  const state = useMemo(() => ({ values, setValues, actionsSlot, setActionsSlot }), [values, actionsSlot]);
  return <PageHeaderContext.Provider value={state}>{children}</PageHeaderContext.Provider>;
}

export function PageHeader({ title, description, actions }: PageHeaderValues & { actions?: ReactNode }) {
  const context = useContext(PageHeaderContext);
  const setValues = context?.setValues;

  useLayoutEffect(() => {
    if (!setValues) return;
    setValues(title === undefined && description === undefined ? null : { title, description });
    return () => setValues(null);
  }, [setValues, title, description]);

  if (!context?.actionsSlot || actions === undefined || actions === null) return null;
  return createPortal(actions, context.actionsSlot);
}
