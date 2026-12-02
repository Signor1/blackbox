import type { TrailEntry } from "@blackbox/recorder";

import { STATUS_META } from "./status";

export type TrailFilter = "all" | "verified" | "sealed" | "problems";

const FILTERS: { id: TrailFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "verified", label: "Verified" },
  { id: "sealed", label: "Sealed" },
  { id: "problems", label: "Problems" },
];

export const matchesFilter = (entry: TrailEntry, filter: TrailFilter) =>
  filter === "all" || (filter === "problems" ? STATUS_META[entry.status].tone === "bad" : entry.status === filter);

export function FilterTabs({ entries, value, onChange }: { entries: TrailEntry[]; value: TrailFilter; onChange: (filter: TrailFilter) => void }) {
  return (
    <div role="tablist" aria-label="Filter decisions" className="mb-3 flex gap-5 overflow-x-auto border-b border-edge">
      {FILTERS.map((filter) => {
        const count = entries.filter((e) => matchesFilter(e, filter.id)).length;
        const active = value === filter.id;
        return (
          <button
            key={filter.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(filter.id)}
            className={`-mb-px flex items-center gap-2 border-b-2 pb-2.5 text-sm font-medium transition-colors ${
              active ? "border-mint text-frost" : "border-transparent text-muted hover:text-frost"
            }`}
          >
            {filter.label}
            <span className={`rounded-full px-1.5 text-xs tabular-nums ${filter.id === "problems" && count > 0 ? "bg-danger/15 text-danger" : "bg-raised text-muted"}`}>{count}</span>
          </button>
        );
      })}
    </div>
  );
}
