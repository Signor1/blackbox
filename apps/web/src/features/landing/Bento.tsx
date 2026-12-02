import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";

import { StatusPill } from "../../components/StatusPill";
import { inView, rise } from "./motion";

function Cell({ title, body, className = "", children, index }: { title: string; body: string; className?: string; children: React.ReactNode; index: number }) {
  return (
    <motion.article custom={index} variants={rise} {...inView} className={`flex flex-col overflow-hidden rounded-3xl bg-sheet ${className}`}>
      <div className="p-7 pb-0">
        <h3 className="text-xl font-bold tracking-tight">{title}</h3>
        <p className="mt-2 max-w-md text-[15px] leading-relaxed text-muted">{body}</p>
      </div>
      <div className="mt-auto p-7 pt-6" data-ui>
        {children}
      </div>
    </motion.article>
  );
}

const RECIPIENTS = [
  ["Agent", "qor1f5vr…qlqfx"],
  ["Compliance", "qor1zn8t…tn9r69"],
  ["Public demo", "qor19rl4…t672h"],
];

function SealVisual() {
  return (
    <div className="rounded-2xl bg-midnight p-4">
      <div className="flex items-center justify-between text-xs font-semibold text-muted">
        <span>Envelope · ML-KEM-1024 + X25519</span>
        <span className="text-mint">3 recipients</span>
      </div>
      <p className="mt-3 truncate font-mono text-[13px] text-frost">qoreseal:AQEDAAAAA8Jx0m4Qp9VbN2kL7sYq…</p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-3">
        {RECIPIENTS.map(([role, address]) => (
          <li key={role} className="rounded-xl bg-raised px-3 py-2.5">
            <span className="block text-xs text-muted">{role}</span>
            <span className="block truncate font-mono text-[13px]">{address}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const CHAIN = [
  ["#3", "c04c…96f3"],
  ["#4", "ed69…51b1"],
  ["#5", "c988…c189"],
];

function ChainVisual() {
  return (
    <ol className="flex items-stretch gap-2">
      {CHAIN.map(([seq, hash], i) => (
        <li key={seq} className="flex flex-1 items-center gap-2">
          <div className="flex-1 rounded-2xl bg-midnight px-3 py-3">
            <span className="block font-mono text-xs text-muted">{seq}</span>
            <span className="mt-1 block truncate font-mono text-[13px]">{hash}</span>
            <span className="mt-2 block text-[11px] font-semibold text-mint">ML-DSA-87 ✓</span>
          </div>
          {i < CHAIN.length - 1 && <ArrowRight className="size-4 shrink-0 text-muted" aria-hidden />}
        </li>
      ))}
    </ol>
  );
}

function StatusVisual() {
  return (
    <ul className="space-y-2">
      {[
        ["#12 Paid hosting invoice", "ok", "Verified"],
        ["#13 Record edited later", "bad", "Tampered"],
        ["#14 Removed from store", "bad", "Missing"],
        ["#16 Sequence 15 skipped", "bad", "Gap"],
      ].map(([text, tone, label]) => (
        <li key={text} className="flex items-center justify-between gap-3 rounded-xl bg-midnight px-3.5 py-2.5 text-sm">
          <span className="truncate">{text}</span>
          <StatusPill tone={tone as "ok" | "bad"}>{label}</StatusPill>
        </li>
      ))}
    </ul>
  );
}

function CodeVisual() {
  return (
    <pre className="overflow-x-auto rounded-2xl bg-midnight p-4 font-mono text-[13px] leading-relaxed text-frost">
      <code>
        <span className="text-muted">// after every action your agent takes</span>
        {`
await recorder.record({
  intent: "Pay GPU inference credits",
  reasoning: "Keeps the 5 QOR reserve.",
  action: { type: "transfer", txHash },
});`}
      </code>
    </pre>
  );
}

function ReportVisual() {
  return (
    <pre className="overflow-hidden rounded-2xl bg-midnight p-4 font-mono text-[13px] leading-relaxed text-frost">
      <code>{`{
  "kind": "blackbox-audit-report",
  "intact": true,
  "decisions": 6,
  "verified": 3,
  "entries": [ … ]
}`}</code>
    </pre>
  );
}

function KeysVisual() {
  return (
    <dl className="divide-y divide-edge rounded-2xl bg-midnight px-4 text-sm">
      {["ML-DSA-87 signing key", "ML-KEM-1024 encryption key", "Recipient card"].map((label) => (
        <div key={label} className="flex items-center justify-between py-3">
          <dt className="text-muted">{label}</dt>
          <dd className="font-semibold text-mint">On chain</dd>
        </div>
      ))}
    </dl>
  );
}

export function Bento() {
  return (
    <section id="how" className="mx-auto max-w-[1280px] px-5 py-28 sm:px-8">
      <h2 className="max-w-3xl text-[clamp(2rem,4.5vw,3.75rem)] font-extrabold leading-[1] tracking-[-0.035em]">Private reasoning. Public history.</h2>
      <p className="mt-6 max-w-2xl text-lg leading-relaxed">
        Each decision is sealed for the people allowed to read it and fingerprinted on chain for everyone else. Nothing in between holds a key.
      </p>
      <div className="mt-14 grid gap-4 md:grid-cols-6">
        <Cell index={0} className="md:col-span-4" title="Sealed to the auditors" body="ML-KEM-1024 encryption to keys published on QoreChain, after each auditor's recipient card is checked against their ML-DSA-87 key.">
          <SealVisual />
        </Cell>
        <Cell index={1} className="md:col-span-2" title="Keys belong to people" body="Each auditor registers their own keys from a keyring funded through QoreX.">
          <KeysVisual />
        </Cell>
        <Cell index={2} className="md:col-span-3" title="Anchored in a hybrid transaction" body="The record's SHA-256 and sequence go on chain, signed with secp256k1 and ML-DSA-87, linked to the record before it.">
          <ChainVisual />
        </Cell>
        <Cell index={3} className="md:col-span-3" title="Rewrites cannot hide" body="The console replays the trail and names every record that was edited, removed, skipped or slipped in.">
          <StatusVisual />
        </Cell>
        <Cell index={4} className="md:col-span-4" title="One call from your agent" body="Drop the recorder into any TypeScript agent. A failed anchor throws, so no decision is lost silently.">
          <CodeVisual />
        </Cell>
        <Cell index={5} className="md:col-span-2" title="Evidence, not screenshots" body="Export the verified trail as a JSON audit report.">
          <ReportVisual />
        </Cell>
      </div>
    </section>
  );
}
