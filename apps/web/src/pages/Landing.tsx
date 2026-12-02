import type { Anchor } from "@blackbox/recorder";
import { listAnchors } from "@blackbox/recorder/chain";
import { ArrowRight } from "lucide-react";
import { motion, type Variants } from "motion/react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { Wordmark } from "../components/Wordmark";
import { DEMO_AGENT, explorerTx, network } from "../lib/config";
import { formatTime, shortHash } from "../lib/format";

const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } }),
};

function LiveTape() {
  const [anchors, setAnchors] = useState<Anchor[] | null>(null);
  useEffect(() => {
    if (DEMO_AGENT) listAnchors(DEMO_AGENT, network).then((a) => setAnchors(a.slice(-5).reverse())).catch(() => setAnchors([]));
  }, []);

  return (
    <div className="rounded-3xl bg-sheet p-5 sm:p-7" data-ui>
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold">Live from {network.chainId}</p>
        <span className="inline-flex items-center gap-2 text-sm text-muted">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-mint" />
          </span>
          Demo treasury agent
        </span>
      </div>
      <ol className="mt-5 space-y-2">
        {(anchors ?? []).map((a, i) => (
          <motion.li key={a.txHash} custom={i} variants={rise} initial="hidden" animate="show" className="grid grid-cols-[48px_1fr_auto] items-center gap-3 rounded-xl bg-raised/70 px-4 py-3">
            <span className="font-mono text-[13px] text-muted">#{a.seq}</span>
            <span className="min-w-0">
              <span className="block truncate font-mono text-[13px] text-frost">sealed {shortHash(a.hash, 14)}</span>
              <span className="block text-xs text-muted">{formatTime(a.timestamp)} · block {a.height.toLocaleString("en-US")}</span>
            </span>
            <a href={explorerTx(a.txHash)} target="_blank" rel="noreferrer" className="text-xs font-semibold text-mint hover:underline">
              Anchor
            </a>
          </motion.li>
        ))}
        {anchors?.length === 0 && <li className="rounded-xl bg-raised/70 px-4 py-6 text-sm text-muted">No decisions anchored yet.</li>}
        {!anchors && <li className="rounded-xl bg-raised/70 px-4 py-6 text-sm text-muted">Reading the chain…</li>}
      </ol>
      <p className="mt-4 text-sm leading-relaxed text-muted">
        Anyone can see that these decisions happened and in what order. Only the agent's auditors can read why.
      </p>
    </div>
  );
}

const FLOW = [
  {
    title: "The agent decides and acts",
    body: "Your agent pays an invoice, rebalances a treasury or holds back. With one call it hands Blackbox what it saw, what it did and why.",
  },
  {
    title: "The reasoning is sealed to the auditors",
    body: "The record is encrypted with ML-KEM-1024 to every auditor's key on the QoreChain registry, after their recipient card is checked against their ML-DSA-87 key. The store only ever holds ciphertext.",
  },
  {
    title: "Its fingerprint goes on chain",
    body: "The SHA-256 of the sealed record and its sequence number go into a hybrid ML-DSA-87 transaction. Each record also names the one before it, so the trail is a chain.",
  },
  {
    title: "Auditors replay the trail",
    body: "The console rebuilds the trail from the chain, decrypts it in the browser and marks every record that was edited, deleted, reordered or skipped.",
  },
];

export function Landing() {
  return (
    <div className="bg-midnight text-frost">
      <header className="mx-auto flex max-w-[1280px] items-center justify-between px-5 py-5 sm:px-8">
        <Wordmark />
        <nav className="flex items-center gap-6 text-sm font-medium">
          <a href="#how" className="hidden text-muted transition-colors hover:text-frost sm:inline">
            How it works
          </a>
          <a href="https://github.com/Signor1/blackbox" className="hidden text-muted transition-colors hover:text-frost sm:inline">
            Source
          </a>
          <Link to="/console" className="inline-flex h-10 items-center rounded-full bg-mint px-5 font-semibold text-mint-ink transition-transform active:scale-[0.97]">
            Open console
          </Link>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid max-w-[1280px] items-center gap-12 px-5 pb-24 pt-14 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:pt-24">
          <div>
            <motion.h1 custom={0} variants={rise} initial="hidden" animate="show" className="text-[clamp(2.75rem,7vw,6rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">
              Every agent decision, on the record.
            </motion.h1>
            <motion.p custom={1} variants={rise} initial="hidden" animate="show" className="mt-8 max-w-xl text-lg leading-relaxed">
              Blackbox is a flight recorder for AI agents on QoreChain. It seals each decision for your auditors with post-quantum encryption and anchors it on
              chain, so you can prove what your agent did and why, now and after Q-Day.
            </motion.p>
            <motion.div custom={2} variants={rise} initial="hidden" animate="show" className="mt-10 flex flex-wrap items-center gap-5">
              <Link
                to="/console"
                className="group inline-flex h-12 items-center gap-2 rounded-full bg-mint px-7 text-base font-semibold text-mint-ink transition-transform active:scale-[0.97]"
              >
                Audit the demo agent
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <a href="#how" className="text-base font-semibold text-frost underline decoration-edge underline-offset-8 hover:decoration-mint">
                See how it works
              </a>
            </motion.div>
          </div>
          <motion.div custom={3} variants={rise} initial="hidden" animate="show">
            <LiveTape />
          </motion.div>
        </section>

        <section className="bg-frost text-midnight">
          <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-28 sm:px-8 lg:grid-cols-2">
            <h2 className="text-[clamp(2rem,4.5vw,3.75rem)] font-extrabold leading-[1] tracking-[-0.035em]">Agents move money. Someone has to answer why.</h2>
            <div className="space-y-5 text-lg leading-relaxed">
              <p>
                An agent's logs live on its operator's servers, where they can be edited, and an agent's reasoning is a trade secret, so it cannot be published.
                Auditors are left with trust.
              </p>
              <p>
                Blackbox keeps the reasoning private and the history public. A record that is changed, removed or slipped in later no longer matches its anchor,
                and the console says so. A record that was harvested today cannot be decrypted by tomorrow's quantum computer.
              </p>
            </div>
          </div>
        </section>

        <section id="how" className="mx-auto max-w-[1280px] px-5 py-28 sm:px-8">
          <h2 className="max-w-3xl text-[clamp(2rem,4.5vw,3.75rem)] font-extrabold leading-[1] tracking-[-0.035em]">From decision to evidence in one call.</h2>
          <ol className="mt-16 grid gap-x-12 gap-y-14 md:grid-cols-2">
            {FLOW.map((step, i) => (
              <motion.li key={step.title} custom={i} variants={rise} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }}>
                <h3 className="text-2xl font-bold tracking-tight">{step.title}</h3>
                <p className="mt-3 max-w-lg text-[17px] leading-relaxed">{step.body}</p>
              </motion.li>
            ))}
          </ol>
          <pre className="mt-20 overflow-x-auto rounded-2xl bg-sheet p-6 font-mono text-[13px] leading-relaxed text-frost">
            <code>{`const recorder = await createFlightRecorder({ identity, tx, vault, auditors: ["qor1…"] });

await recorder.record({
  intent: "Pay the hosting invoice of 0.25 QOR",
  reasoning: "Balance is 14.6 QOR; paying keeps the 5 QOR reserve.",
  inputs: { balanceUqor: "14600000" },
  action: { type: "transfer", summary: "Paid 0.25 QOR", txHash },
});`}</code>
          </pre>
        </section>

        <section className="bg-mint text-mint-ink">
          <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-24 sm:px-8 lg:grid-cols-[1fr_1.2fr]">
            <h2 className="text-[clamp(2rem,4.5vw,3.75rem)] font-extrabold leading-[1] tracking-[-0.035em]">Built on QoreChain's post-quantum stack.</h2>
            <dl className="grid gap-6 text-[17px] leading-relaxed sm:grid-cols-2">
              {[
                ["QoreSeal", "ML-KEM-1024 + X25519 envelopes, the on-chain encryption key registry and signed recipient cards."],
                ["QoreSign", "ML-DSA-87 message signatures that bind each auditor's encryption key to their account."],
                ["QoreChain SDK", "Hybrid secp256k1 + ML-DSA-87 transactions for key registration and every anchor."],
                ["QoreX", "Auditors fund their keyring from the wallet with a hybrid-signed transfer."],
              ].map(([name, body]) => (
                <div key={name}>
                  <dt className="text-xl font-bold">{name}</dt>
                  <dd className="mt-2">{body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-[1280px] px-5 pb-10 pt-24 sm:px-8">
        <p className="text-[clamp(4rem,16vw,14rem)] font-extrabold leading-[0.85] tracking-[-0.05em]">Blackbox</p>
        <div className="mt-8 flex flex-wrap justify-between gap-4 text-sm text-muted">
          <span>Built for Build Before Q-Day on {network.chainId}. Apache-2.0.</span>
          <a href="https://github.com/Signor1/blackbox" className="hover:text-frost">
            github.com/Signor1/blackbox
          </a>
        </div>
      </footer>
    </div>
  );
}
