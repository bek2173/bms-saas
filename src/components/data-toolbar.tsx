"use client";

import type { ReactNode } from "react";
import { DownloadIcon, SearchIcon } from "@/components/icons";

export default function DataToolbar({
  query,
  onQuery,
  placeholder = "Search…",
  filter,
  onFilter,
  filterOptions,
  onExport,
  exportLabel = "Export CSV",
  onReset,
  extra,
}: {
  query: string;
  onQuery: (q: string) => void;
  placeholder?: string;
  filter?: string;
  onFilter?: (f: string) => void;
  filterOptions?: { value: string; label: string }[];
  onExport?: () => void;
  exportLabel?: string;
  /** When provided, renders a button that clears all search + filters. */
  onReset?: () => void;
  extra?: ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      <div className="relative min-w-52 flex-1">
        <SearchIcon
          width={15}
          height={15}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-taupe/60"
        />
        <input
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-lg border border-stone-soft bg-white py-2 pl-9 pr-3 text-sm text-ink placeholder:text-taupe/50 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/25"
        />
      </div>
      {filterOptions && onFilter && (
        <select
          value={filter}
          onChange={(e) => onFilter(e.target.value)}
          className="rounded-lg border border-stone-soft bg-white px-3 py-2 text-sm text-ink focus:border-gold focus:outline-none"
        >
          {filterOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )}
      {onExport && (
        <button
          onClick={onExport}
          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-soft bg-white px-4 py-2 text-sm font-medium text-taupe transition-colors hover:border-gold/50 hover:text-ink"
        >
          <DownloadIcon width={15} height={15} />
          {exportLabel}
        </button>
      )}
      {onReset && (
        <button
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" width={14} height={14} aria-hidden>
            <path d="M3 12a9 9 0 1 0 3-6.7" />
            <path d="M3 4v5h5" />
          </svg>
          Reset filters
        </button>
      )}
      {extra}
    </div>
  );
}

const selectCls =
  "rounded-lg border border-stone-soft bg-white px-3 py-2 text-sm text-ink focus:border-gold focus:outline-none";

export { selectCls };
