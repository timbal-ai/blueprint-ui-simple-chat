import type { MouseEvent, ReactNode } from "react";
import { useNavigate } from "react-router-dom";

/**
 * Plain links inside a base component (an empty state's way back) move within
 * the app: without this each one reloads the page and loses what it holds.
 * A new tab, a download or another site stay the browser's.
 */
export function AppLinks({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const follow = (event: MouseEvent<HTMLDivElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const link = (event.target as Element).closest("a");
    const to = link?.getAttribute("href");
    if (!link || !to || !/^\/(?![/\\])/.test(to) || link.target || link.hasAttribute("download")) return;
    event.preventDefault();
    navigate(to);
  };
  return <div className="contents" onClick={follow}>{children}</div>;
}
