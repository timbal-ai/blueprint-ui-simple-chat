import { createContext, useContext } from "react";

import type { IconComponent } from "@/house/icons";

/** One hit of `GET <config.search.path>?q=`: its kind (one of `config.search.kinds`), what it is called and where it opens. */
export interface SearchResult {
  type: string;
  id: string | number;
  title: string;
  subtitle?: string;
  href: string;
}

export interface SearchResponse {
  results: SearchResult[];
}

/** A screen of the rail the search can open by its name. */
export interface SearchPlace {
  to: string;
  label: string;
  icon: IconComponent;
}

export interface SearchValue {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export const SearchContext = createContext<SearchValue>({ open: false, setOpen: () => {} });

/** The app's one search (⌘K): open it from the rail or from a screen. */
export function useSearch() {
  return useContext(SearchContext);
}
