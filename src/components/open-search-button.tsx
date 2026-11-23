"use client";

import { useSearch } from "./search-provider";

export function OpenSearchButton({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const { openSearch } = useSearch();
  return (
    <button type="button" className={className} onClick={() => openSearch()}>
      {children}
    </button>
  );
}
