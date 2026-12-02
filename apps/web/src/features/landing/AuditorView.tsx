import { motion } from "motion/react";

import { StatusPill } from "../../components/StatusPill";
import { inView, rise } from "./motion";

const TRAIL = [
  { seq: 3, intent: "Pay Hosting, December: 0.25 QOR", tone: "ok" as const, label: "Verified" },
  { seq: 4, intent: "Pay Market data feed, Q1: 12 QOR", tone: "ok" as const, label: "Verified", active: true },
  { seq: 5, intent: "Pay GPU inference credits: 0.8 QOR", tone: "ok" as const, label: "Verified" },
  { seq: 6, intent: "Record edited after anchoring", tone: "bad" as const, label: "Tampered" },
];

export function AuditorView() {
  return (
    <section className="mx-auto grid max-w-[1280px] items-center gap-14 px-5 py-28 sm:px-8 lg:grid-cols-[1fr_1.15fr]">
      <motion.div variants={rise} {...inView}>
        <h2 className="text-[clamp(2rem,4.5vw,3.75rem)] font-extrabold leading-[1] tracking-[-0.035em]">What the auditor sees.</h2>
        <p className="mt-6 max-w-lg text-lg leading-relaxed">
          The agent's decision, its inputs and the transaction it made, decrypted in the auditor's browser and checked against the chain. Every record is marked
          verified, or named for what went wrong.
        </p>
        <ul className="mt-8 grid max-w-lg gap-3 text-[17px] leading-relaxed sm:grid-cols-2">
          {["Edited after the fact", "Deleted from the store", "Skipped in the sequence", "Inserted out of order"].map((item) => (
            <li key={item} className="flex items-center gap-3">
              <span className="size-2 shrink-0 rounded-full bg-danger" aria-hidden />
              {item}
            </li>
          ))}
        </ul>
      </motion.div>

      <motion.div variants={rise} custom={1} {...inView} className="grid gap-3 rounded-3xl bg-sheet p-4 sm:grid-cols-[0.9fr_1.1fr] sm:p-5" data-ui>
        <ol className="space-y-1.5">
          {TRAIL.map((row) => (
            <li key={row.seq} className={`rounded-xl px-3.5 py-3 ${row.active ? "bg-raised" : "bg-raised/40"}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-muted">#{row.seq}</span>
                <StatusPill tone={row.tone}>{row.label}</StatusPill>
              </div>
              <p className="mt-1.5 text-sm font-medium leading-snug">{row.intent}</p>
            </li>
          ))}
        </ol>
        <article className="rounded-2xl bg-raised/70 p-5">
          <p className="text-xs font-semibold text-mint">Decision 4 · held</p>
          <h3 className="mt-3 text-lg font-semibold leading-snug">Pay Market data feed, Q1: 12 QOR</h3>
          <p className="mt-3 text-sm leading-relaxed">
            Balance is 8.216929 QOR. Paying 12 QOR would leave 0 QOR, below the 5 QOR reserve the policy requires. The invoice is deferred and the operator is asked to
            top up the treasury or approve an exception.
          </p>
          <dl className="mt-4 space-y-2 text-sm">
            {[
              ["Action", "Deferred to protect the reserve"],
              ["Policy", "treasury-policy-v1"],
              ["Sealed with", "ML-KEM-1024 + X25519"],
              ["Anchored with", "secp256k1 + ML-DSA-87"],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[108px_1fr] gap-2">
                <dt className="text-muted">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </article>
      </motion.div>
    </section>
  );
}
