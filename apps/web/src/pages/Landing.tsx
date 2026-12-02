import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";

import { Wordmark } from "../components/Wordmark";
import { AuditorView } from "../features/landing/AuditorView";
import { LiveTape } from "../features/landing/LiveTape";
import { inView, rise } from "../features/landing/motion";
import { Comparison, Faq, UseCases } from "../features/landing/Sections";
import { network, REPO_URL } from "../lib/config";

const DEMO_LINK = "/console?auditor=demo";

const FLOW = [
  ["The agent decides and acts", "Your agent pays an invoice, rebalances a treasury or holds back. With one call it hands Blackbox what it saw, what it did and why."],
  [
    "The reasoning is sealed to the auditors",
    "The record is encrypted with ML-KEM-1024 to every auditor's key on the QoreChain registry, after their recipient card is checked against their ML-DSA-87 key. The store only ever holds ciphertext.",
  ],
  [
    "Its fingerprint goes on chain",
    "The SHA-256 of the sealed record and its sequence number go into a hybrid ML-DSA-87 transaction. Each record also names the one before it, so the trail is a chain.",
  ],
  ["Auditors replay the trail", "The console rebuilds the trail from the chain, decrypts it in the browser and marks every record that was edited, deleted, reordered or skipped."],
];

const STACK = [
  ["QoreSeal", "ML-KEM-1024 + X25519 envelopes, the on-chain encryption key registry and signed recipient cards."],
  ["QoreSign", "ML-DSA-87 message signatures that bind each auditor's encryption key to their account."],
  ["QoreChain SDK", "Hybrid secp256k1 + ML-DSA-87 transactions for key registration and every anchor."],
  ["QoreX", "Auditors fund their keyring from the wallet with a hybrid-signed transfer."],
];

const heading = "text-[clamp(2rem,4.5vw,3.75rem)] font-extrabold leading-[1] tracking-[-0.035em]";

export function Landing() {
  return (
    <div className="bg-midnight text-frost">
      <header className="mx-auto flex max-w-[1280px] items-center justify-between px-5 py-5 sm:px-8">
        <Wordmark />
        <nav className="flex items-center gap-6 text-sm font-medium" aria-label="Main">
          <a href="#how" className="hidden text-muted transition-colors hover:text-frost md:inline">
            How it works
          </a>
          <a href="#faq" className="hidden text-muted transition-colors hover:text-frost md:inline">
            FAQ
          </a>
          <a href={REPO_URL} className="hidden text-muted transition-colors hover:text-frost md:inline">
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
                to={DEMO_LINK}
                className="group inline-flex h-12 items-center gap-2 rounded-full bg-mint px-7 text-base font-semibold text-mint-ink transition-transform active:scale-[0.97]"
              >
                Audit the demo agent
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link to="/console/integrate" className="text-base font-semibold text-frost underline decoration-edge underline-offset-8 hover:decoration-mint">
                Connect your agent
              </Link>
            </motion.div>
          </div>
          <motion.div custom={3} variants={rise} initial="hidden" animate="show">
            <LiveTape />
          </motion.div>
        </section>

        <section className="bg-frost text-midnight">
          <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-28 sm:px-8 lg:grid-cols-2">
            <h2 className={heading}>Agents move money. Someone has to answer why.</h2>
            <div className="space-y-5 text-lg leading-relaxed">
              <p>
                An agent's logs live on its operator's servers, where they can be edited, and an agent's reasoning is a trade secret, so it cannot be published.
                Auditors are left with trust.
              </p>
              <p>
                Blackbox keeps the reasoning private and the history public. A record that is changed, removed or slipped in later no longer matches its anchor,
                and the console says so. A record harvested today cannot be decrypted by tomorrow's quantum computer.
              </p>
            </div>
          </div>
        </section>

        <AuditorView />

        <section id="how" className="bg-sheet">
          <div className="mx-auto max-w-[1280px] px-5 py-28 sm:px-8">
            <h2 className={`max-w-3xl ${heading}`}>From decision to evidence in one call.</h2>
            <ol className="mt-16 grid gap-x-12 gap-y-14 md:grid-cols-2">
              {FLOW.map(([title, body], i) => (
                <motion.li key={title} custom={i} variants={rise} {...inView}>
                  <h3 className="text-2xl font-bold tracking-tight">{title}</h3>
                  <p className="mt-3 max-w-lg text-[17px] leading-relaxed">{body}</p>
                </motion.li>
              ))}
            </ol>
            <pre className="mt-20 overflow-x-auto rounded-2xl bg-midnight p-6 font-mono text-[13px] leading-relaxed text-frost">
              <code>{`const recorder = await createFlightRecorder({ identity, tx, vault, auditors: ["qor1…"] });

await recorder.record({
  intent: "Pay the December hosting invoice",
  reasoning: "Balance 10.3 QOR; paying keeps the 5 QOR reserve.",
  inputs: { balanceUqor: "10324357" },
  action: { type: "transfer", summary: "Paid 0.25 QOR", txHash },
});`}</code>
            </pre>
          </div>
        </section>

        <UseCases />
        <Comparison />

        <section className="bg-mint text-mint-ink">
          <div className="mx-auto grid max-w-[1280px] gap-10 px-5 py-24 sm:px-8 lg:grid-cols-[1fr_1.2fr]">
            <h2 className={heading}>Built on QoreChain's post-quantum stack.</h2>
            <dl className="grid gap-6 text-[17px] leading-relaxed sm:grid-cols-2">
              {STACK.map(([name, body]) => (
                <div key={name}>
                  <dt className="text-xl font-bold">{name}</dt>
                  <dd className="mt-2">{body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <div id="faq" className="pt-28">
          <Faq />
        </div>

        <section className="mx-auto max-w-[1280px] px-5 pb-12 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-sheet p-8 sm:p-12 lg:flex-row lg:items-center">
            <h2 className="max-w-2xl text-[clamp(1.75rem,3.5vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.03em]">Open a real trail on testnet in one click.</h2>
            <Link
              to={DEMO_LINK}
              className="group inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-mint px-7 text-base font-semibold text-mint-ink transition-transform active:scale-[0.97]"
            >
              Audit the demo agent
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-[1280px] px-5 pb-10 pt-20 sm:px-8">
        <p className="text-[clamp(4rem,16vw,14rem)] font-extrabold leading-[0.85] tracking-[-0.05em]">Blackbox</p>
        <div className="mt-8 flex flex-wrap justify-between gap-4 text-sm text-muted">
          <span>Built for Build Before Q-Day on {network.chainId}. Apache-2.0.</span>
          <a href={REPO_URL} className="hover:text-frost">
            github.com/Signor1/blackbox
          </a>
        </div>
      </footer>
    </div>
  );
}
