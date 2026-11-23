"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { SearchEntry } from "@/lib/types";

type SearchContextValue = {
  entries: SearchEntry[];
  open: boolean;
  query: string;
  setQuery: (value: string) => void;
  openSearch: (query?: string) => void;
  closeSearch: () => void;
};

const SearchContext = createContext<SearchContextValue | null>(null);

export function SearchProvider({
  entries,
  children,
}: {
  entries: SearchEntry[];
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const openSearch = useCallback((next = "") => {
    setQuery(next);
    setOpen(true);
  }, []);

  const closeSearch = useCallback(() => {
    setOpen(false);
  }, []);

  const value = useMemo(
    () => ({ entries, open, query, setQuery, openSearch, closeSearch }),
    [entries, open, query, openSearch, closeSearch],
  );

  return (
    <SearchContext.Provider value={value}>{children}</SearchContext.Provider>
  );
}

export function useSearch(): SearchContextValue {
  const value = useContext(SearchContext);
  if (!value) {
    throw new Error("useSearch must be used inside SearchProvider");
  }
  return value;
}
