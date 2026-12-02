import type { TrailEntry } from "@blackbox/recorder";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "motion/react";

import { Hash } from "../../components/Hash";
import { StatusPill } from "../../components/StatusPill";
import { explorerTx } from "../../lib/config";
import { describeInput, formatTime } from "../../lib/format";
import { STATUS_META } from "./status";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[120px_1fr] gap-3 py-2 text-sm">
      <dt className="text-muted">{label}</dt>
      <dd className="min-w-0 [overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

export function RecordDetail({ entry, onPrevious, onNext }: { entry: TrailEntry; onPrevious?: () => void; onNext?: () => void }) {
  const meta = STATUS_META[entry.status];
  const { record, anchor } = entry;
  return (
    <motion.article
      key={`${anchor.txHash}-${entry.status}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl bg-raised/60 p-5"
      aria-live="polite"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1">
          <button type="button" onClick={onPrevious} disabled={!onPrevious} aria-label="Previous decision" className="grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-edge hover:text-frost disabled:opacity-30">
            <ChevronLeft className="size-4" />
          </button>
          <h2 className="px-1 text-base font-semibold tabular-nums">Decision {anchor.seq}</h2>
          <button type="button" onClick={onNext} disabled={!onNext} aria-label="Next decision" className="grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-edge hover:text-frost disabled:opacity-30">
            <ChevronRight className="size-4" />
          </button>
        </div>
        <StatusPill tone={meta.tone}>{meta.label}</StatusPill>
      </div>
      <p className={`mt-2 text-sm leading-relaxed ${meta.tone === "bad" ? "text-danger" : "text-muted"}`}>{entry.issue ?? meta.meaning}</p>

      {record && (
        <>
          <h3 className="mt-6 text-xl font-semibold leading-snug tracking-tight [overflow-wrap:anywhere]">{record.intent}</h3>
          <p className="mt-3 text-[15px] leading-relaxed [overflow-wrap:anywhere]">{record.reasoning}</p>
          <dl className="mt-5">
            <Field label="Action">
              {record.action.summary}
              {record.action.txHash && (
                <span className="mt-1 block">
                  <Hash value={record.action.txHash} href={explorerTx(record.action.txHash)} />
                </span>
              )}
            </Field>
            <Field label="Decided at">{formatTime(record.at)}</Field>
            {record.model && <Field label="Policy">{record.model}</Field>}
            {Object.entries(record.inputs).map(([key, raw]) => {
              const input = describeInput(key, raw);
              return (
                <Field key={key} label={input.label}>
                  <span className={input.mono ? "font-mono text-[13px]" : "tabular-nums"}>{input.value}</span>
                </Field>
              );
            })}
          </dl>
        </>
      )}

      <ol className="mt-6 grid grid-cols-3 gap-1.5 text-xs" aria-label="Chain of custody">
        {[
          ["Previous record", record ? (record.prev ? `${record.prev.slice(0, 8)}…` : "Genesis") : "Sealed"],
          ["This record", `${anchor.hash.slice(0, 8)}…`],
          ["Anchored", `block ${anchor.height.toLocaleString("en-US")}`],
        ].map(([label, value], i) => (
          <li key={label} className={`rounded-xl px-3 py-2.5 ${i === 1 ? (meta.tone === "bad" ? "bg-danger/15" : "bg-mint/10") : "bg-midnight/60"}`}>
            <span className="block text-muted">{label}</span>
            <span className="mt-0.5 block truncate font-mono text-[12px] text-frost">{value}</span>
          </li>
        ))}
      </ol>

      <dl className="mt-5 border-t border-edge pt-3">
        <Field label="Envelope">
          <Hash value={anchor.hash} />
        </Field>
        {record && <Field label="Previous">{record.prev ? <Hash value={record.prev} /> : <span className="text-muted">Genesis record</span>}</Field>}
        <Field label="Anchor tx">
          <Hash value={anchor.txHash} href={explorerTx(anchor.txHash)} />
        </Field>
        <Field label="Block">
          <span className="tabular-nums">{anchor.height.toLocaleString("en-US")}</span>
        </Field>
      </dl>
    </motion.article>
  );
}
