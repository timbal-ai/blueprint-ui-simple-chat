import { useContext, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";

import { ChevronLeft, Info } from "@/house/icons";
import { Truncated } from "@/house/layout/truncated";
import { words } from "@/house/locale";
import { backState } from "@/lib/list-return";
import { activeNavItem } from "@/shell/nav-model";
import { ScreenHeaderContext, useScreenHeaderState, type ScreenHeaderValues } from "@/shell/screen-header-state";
import { Tooltip } from "@/stacks/ui/tooltip";

/**
 * Page → shell header channel. The shell owns the one header on a routed page
 * (title, one line of live values, actions on the right); a page never prints
 * its own heading. When the header has to say something only the page knows,
 * the page renders `ScreenHeader` anywhere in its tree, with a `description`
 * (one line of live values) and its `actions` (the page's own buttons).
 *
 * A record's own page also passes its `title` (the record's name) and `back`:
 * the place it belongs to, shown before the title as the way back
 * (`back={{ to: "/invoices", label: "Invoices" }}`): a small pill with a chevron
 * and that place's glyph, then the place's name and a slash, as a breadcrumb.
 * `back.groupControls` groups compact record actions with navigation on a phone.
 * `hint` puts an «i» after the title (what a report computes); `status` floats
 * in the middle of the header (the bar of unsaved changes, `UnsavedBar`).
 * A `MetricStrip` with `size="compact"` in that slot moves below the controls
 * on a narrow page. It does not change the frame's choice of header form.
 *
 * `title`, `description`, `back` and `hint` travel through state; `actions` and
 * `status` are portalled into the header's slots, so the page keeps owning their
 * handlers.
 *
 * It is not called `PageHeader` on purpose: the runtime package exports a
 * `PageHeader` of its own (a heading printed in the page), and the platform's
 * lint asks any file that uses that name for the padding this shell already
 * gives every page.
 */
export function ScreenHeaderProvider({ children }: { children: ReactNode }) {
  const [values, setValues] = useState<ScreenHeaderValues | null>(null);
  const [actionsSlot, setActionsSlot] = useState<HTMLElement | null>(null);
  const [statusSlot, setStatusSlot] = useState<HTMLElement | null>(null);
  const state = useMemo(() => ({ values, setValues, actionsSlot, setActionsSlot, statusSlot, setStatusSlot }), [values, actionsSlot, statusSlot]);
  return <ScreenHeaderContext.Provider value={state}>{children}</ScreenHeaderContext.Provider>;
}

export function ScreenHeader({ title, description, back, hint, actions, status }: ScreenHeaderValues & { actions?: ReactNode; status?: ReactNode }) {
  const context = useContext(ScreenHeaderContext);
  const setValues = context?.setValues;
  const backTo = back?.to;
  const backLabel = back?.label;
  const groupControls = back?.groupControls;

  useLayoutEffect(() => {
    if (!setValues) return;
    const way = backTo !== undefined && backLabel !== undefined ? { to: backTo, label: backLabel, groupControls } : undefined;
    setValues(title === undefined && description === undefined && !way && hint === undefined ? null : { title, description, back: way, hint });
    return () => setValues(null);
  }, [setValues, title, description, backTo, backLabel, groupControls, hint]);

  return (
    <>
      {context?.actionsSlot && actions !== undefined && actions !== null ? createPortal(actions, context.actionsSlot) : null}
      {context?.statusSlot && status !== undefined && status !== null ? createPortal(status, context.statusSlot) : null}
    </>
  );
}

/**
 * The header's lead: on a record's page the way back (a pill with a chevron
 * and the place's glyph, measured off the reference's admin: 28 px tall, a capsule),
 * the place's name and a slash; then the title, its «i» and the line of live
 * values. The shell draws it; a page sets it through `ScreenHeader`.
 */
export function ScreenHeaderLead({ title }: { title: string }) {
  const { pathname, state } = useLocation();
  const { values } = useScreenHeaderState();
  const back = values?.back;
  const Glyph = back ? activeNavItem(back.to.split(/[?#]/, 1)[0])?.icon : undefined;
  // A place's own page leads with its rail row's glyph, as the reference's admin does; a record's page leads with the way back instead.
  const Place = !back && values?.title === undefined ? activeNavItem(pathname)?.icon : undefined;
  const heading = (
    <h1
      data-slot="shell-title"
      className="flex max-w-full min-w-0 items-center gap-2.5 text-(length:--sheet-title) font-semibold text-ink-strong"
    >
      {Place ? <Place aria-hidden className="ml-0.5 size-4 shrink-0 text-ink-strong" /> : null}
      <span className="min-w-0 truncate">{title}</span>
    </h1>
  );
  return (
    <>
      {back ? (
        <div data-slot="shell-back" className="flex shrink-0 items-center gap-2.5">
          {/* A link, so it opens in a new tab like any other; drawn as the kit's secondary button at the header's size. */}
          <Link
            to={back.to}
            state={backState(state, back.to)}
            aria-label={words.shell.backTo(back.label)}
            className="flex h-7 shrink-0 items-center gap-1 rounded-full bg-card px-2.5 text-ink-secondary shadow-(--shadow-btn-secondary) outline-none transition-colors duration-(--duration-quick) ease-(--ease-smooth-out) hover:bg-fill-hover hover:text-ink focus-visible:shadow-(--shadow-focus)"
          >
            <ChevronLeft aria-hidden className="size-4" />
            {Glyph ? <Glyph aria-hidden className="size-4" /> : null}
          </Link>
          <span className="flex items-center gap-1.5 text-(length:--sheet-title) text-ink-secondary max-sm:hidden" aria-hidden>
            {back.label}
            <span data-slot="shell-crumb-slash" className="text-ink-tertiary">
              /
            </span>
          </span>
        </div>
      ) : null}
      <div data-slot="shell-heading" className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3">
        {values?.hint ? (
          <div className="flex max-w-full min-w-0 items-center gap-1">
            {heading}
            <Tooltip size="md" title={title} content={values.hint} placement="bottom">
              <button
                type="button"
                aria-label={words.layout.whatIs(title)}
                className="grid size-6 shrink-0 place-items-center rounded-full text-icon-muted outline-none transition-colors hover:text-ink focus-visible:shadow-(--shadow-focus)"
              >
                <Info aria-hidden className="size-4" />
              </button>
            </Tooltip>
          </div>
        ) : (
          heading
        )}
        {values?.description ? (
          <Truncated text={values.description} className="text-xs text-ink-secondary tabular-nums @min-[40rem]/page:text-sm" />
        ) : null}
      </div>
    </>
  );
}

/**
 * Where `ScreenHeader`'s `status` lands: in the middle of the header from
 * `xl` and beside the title below it. On a phone it takes the bar's place while
 * it is there (`styles/theme.css`): saving or discarding comes first.
 */
export function ScreenHeaderStatus() {
  const { statusRef } = useScreenHeaderState();
  return (
    <div
      ref={statusRef}
      data-slot="shell-status"
      className="flex min-w-0 justify-center empty:hidden xl:absolute xl:top-1/2 xl:left-1/2 xl:-translate-x-1/2 xl:-translate-y-1/2"
    />
  );
}
