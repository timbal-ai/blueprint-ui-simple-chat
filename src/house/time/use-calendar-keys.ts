import type { KeyboardEvent } from "react";

export interface CalendarKeysOptions {
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
}

/** Where a key is text or a choice being typed, not a move of the calendar. */
const TYPING = "input, textarea, select, [contenteditable]:not([contenteditable='false']), [role='textbox'], [role='searchbox'], [role='combobox'], [role='listbox'], [role='menu']";

/**
 * The keys of a calendar, as the `onKeyDown` of the element that wraps
 * `CalendarBar` and the calendar it moves: PageUp is the previous period,
 * PageDown the next, T is today. It takes the same three handlers as the bar.
 * Keys typed in a field, keys held with ⌘, Ctrl or Alt, and keys from a menu
 * or a sheet opened from inside the wrapper are left alone. When the move
 * takes away what had the focus (an event of the period left behind), the
 * bar takes it, so the next key still lands.
 *
 * @example
 * const move = { onPrevious: () => step(-1), onNext: () => step(1), onToday: () => setDate(today) };
 * const onKeyDown = useCalendarKeys(move);
 * <section aria-label="Bookings" onKeyDown={onKeyDown}>
 *   <CalendarBar label="Bookings calendar" period={period} {...move} />
 *   <ResourceTimeline … />
 * </section>
 */
export function useCalendarKeys({ onPrevious, onNext, onToday }: CalendarKeysOptions) {
  return (event: KeyboardEvent<HTMLElement>) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    const wrapper = event.currentTarget;
    const target = event.target;
    // A portal's keys bubble here through React, not through the page: they belong to the menu or the sheet.
    if (!(target instanceof Element) || !wrapper.contains(target) || target.closest(TYPING)) return;
    if (event.key === "PageUp") onPrevious();
    else if (event.key === "PageDown") onNext();
    else if (event.key.toLowerCase() === "t") onToday();
    else return;
    event.preventDefault();
    requestAnimationFrame(() => {
      const focused = document.activeElement;
      if (wrapper.contains(focused) && !focused?.matches(":disabled")) return;
      wrapper.querySelector<HTMLElement>("[data-slot='calendar-bar']")?.focus({ preventScroll: true });
    });
  };
}
