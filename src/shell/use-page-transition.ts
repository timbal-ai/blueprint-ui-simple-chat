import { useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useLocation } from "react-router-dom";

/** The copilot at full width opens and closes with its own motion. */
const OWN_MOTION = "/chat";
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The address the routes draw. A change of query or state is drawn at once; a
 * change of page is held until the browser has a picture of the page being
 * left, so the two cross instead of cutting (`styles/transitions.css`, "Pages").
 * Without the View Transitions API, or with reduced motion, it changes at once.
 */
export function usePageTransition() {
  const location = useLocation();
  const [shown, setShown] = useState(location);
  const latest = useRef(location);
  const turn = useRef(0);

  const samePage = shown.pathname === location.pathname;
  if (samePage && shown !== location) setShown(location);

  useLayoutEffect(() => {
    latest.current = location;
    if (samePage) return;
    const show = () => flushSync(() => setShown(latest.current));
    if (!document.startViewTransition || calm() || location.pathname === OWN_MOTION || shown.pathname === OWN_MOTION) {
      setShown(location);
      return;
    }
    const root = document.documentElement;
    const mine = ++turn.current;
    // A dialog that closes with the page is above it: then the whole window crosses as one picture.
    if (document.querySelector("dialog[open]")) delete root.dataset.turning;
    else root.dataset.turning = "";
    const transition = document.startViewTransition(show);
    // A newer change of page skips this one: that is not an error.
    transition.ready.catch(() => {});
    void transition.finished.catch(() => {}).then(() => {
      if (mine === turn.current) delete root.dataset.turning;
    });
    // `shown` follows from this effect: only a new address starts a transition.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  return samePage ? location : shown;
}
