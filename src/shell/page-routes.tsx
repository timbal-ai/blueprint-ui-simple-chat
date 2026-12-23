import type { ReactNode } from "react";
import { Routes } from "react-router-dom";

import { usePageTransition } from "@/shell/use-page-transition";

/** The app's `Routes`, with one page crossing into the next. */
export function PageRoutes({ children }: { children: ReactNode }) {
  return <Routes location={usePageTransition()}>{children}</Routes>;
}
