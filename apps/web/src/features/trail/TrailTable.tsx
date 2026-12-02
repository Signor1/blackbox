import type { TrailEntry } from "@blackbox/recorder";

import { StatusPill } from "../../components/StatusPill";
import { formatTime, shortHash } from "../../lib/format";
import { STATUS_META } from "./status";

export function TrailTable({ entries, selected, onSelect }: { entries: TrailEntry[]; selected: number | null; onSelect: (seq: number) => void }) {
  return (
    <table className="w-full table-fixed text-left text-sm">
      <thead>
        <tr className="text-[13px] text-muted">
          <th className="w-14 pb-2 font-medium">Seq</th>
          <th className="pb-2 font-medium">Decision</th>
          <th className="hidden w-40 pb-2 font-medium md:table-cell">Anchored</th>
          <th className="w-32 pb-2 text-right font-medium">Status</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => {
          const meta = STATUS_META[entry.status];
          const active = selected === entry.anchor.seq;
          return (
            <tr
              key={entry.anchor.txHash}
              onClick={() => onSelect(entry.anchor.seq)}
              className={`cursor-pointer border-t border-edge/70 transition-colors ${active ? "bg-raised" : "hover:bg-raised/50"}`}
            >
              <td className="py-3.5 pl-2 font-mono text-[13px] text-muted tabular-nums">{entry.anchor.seq}</td>
              <td className="truncate py-3.5 pr-4">
                <button type="button" onClick={() => onSelect(entry.anchor.seq)} className="max-w-full truncate text-left font-medium" aria-pressed={active}>
                  {entry.record?.intent ?? <span className="font-mono text-[13px] text-muted">{shortHash(entry.anchor.hash, 12)}</span>}
                </button>
              </td>
              <td className="hidden py-3.5 text-muted tabular-nums md:table-cell">{formatTime(entry.anchor.timestamp)}</td>
              <td className="py-3.5 pr-2 text-right">
                <StatusPill tone={meta.tone}>{meta.label}</StatusPill>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
