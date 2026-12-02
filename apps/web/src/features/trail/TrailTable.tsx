import type { DecisionRecord, TrailEntry } from "@blackbox/recorder";
import { ArrowUpRight, Lock, PauseCircle, Zap } from "lucide-react";

import { StatusPill } from "../../components/StatusPill";
import { formatQor, formatTime, shortHash } from "../../lib/format";
import { STATUS_META } from "./status";

const ACTIONS = {
  transfer: { icon: ArrowUpRight, label: "Paid" },
  hold: { icon: PauseCircle, label: "Held" },
  contract_call: { icon: Zap, label: "Called" },
  other: { icon: Zap, label: "Acted" },
} as const;

function ActionCell({ record }: { record?: DecisionRecord }) {
  if (!record) {
    return (
      <span className="inline-flex items-center gap-1.5 text-muted">
        <Lock className="size-3.5" aria-hidden />
        Sealed
      </span>
    );
  }
  const { icon: Icon, label } = ACTIONS[record.action.type];
  const amount = record.inputs.invoiceUqor ?? record.inputs.amountUqor;
  return (
    <span className={`inline-flex items-center gap-1.5 ${record.action.type === "hold" ? "text-warn" : "text-frost"}`}>
      <Icon className="size-3.5" aria-hidden />
      {label}
      {amount !== undefined && /^\d+$/.test(String(amount)) && <span className="text-muted tabular-nums">{formatQor(BigInt(String(amount)))}</span>}
    </span>
  );
}

export function TrailTable({ entries, selected, onSelect }: { entries: TrailEntry[]; selected: number | null; onSelect: (seq: number) => void }) {
  return (
    <table className="w-full table-fixed text-left text-sm">
      <thead>
        <tr className="text-[13px] text-muted">
          <th className="w-14 pb-2 font-medium">Seq</th>
          <th className="pb-2 font-medium">Decision</th>
          <th className="hidden w-36 pb-2 font-medium lg:table-cell">Action</th>
          <th className="hidden w-36 pb-2 font-medium md:table-cell">Anchored</th>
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
                  {entry.record ? entry.record.intent.replace(/ to qor1\S+$/, "") : <span className="font-mono text-[13px] text-muted">{shortHash(entry.anchor.hash, 12)}</span>}
                </button>
              </td>
              <td className="hidden py-3.5 text-sm lg:table-cell">
                <ActionCell record={entry.record} />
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
