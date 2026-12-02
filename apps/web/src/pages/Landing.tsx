import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { Wordmark } from "../components/Wordmark";
import { Bento } from "../features/landing/Bento";
import { Footer } from "../features/landing/Footer";
import { HeroConsole } from "../features/landing/HeroConsole";
import { Comparison, Faq, UseCases } from "../features/landing/Sections";
import { DEMO_AGENT, REPO_URL } from "../lib/config";

const DEMO_LINK = `/console?agent=${DEMO_AGENT}&auditor=demo`;
const heading = "text-[clamp(2rem,4.5vw,3.75rem)] font-extrabold leading-[1] tracking-[-0.035em]";

const KITS = ["QoreSeal", "QoreSign", "QoreChain SDK", "QoreX", "ML-KEM-1024", "ML-DSA-87", "create-qorechain-dapp"];

const STACK = [
  ["QoreSeal", "ML-KEM-1024 + X25519 envelopes, the on-chain encryption key registry and signed recipient cards."],
  ["QoreSign", "ML-DSA-87 message signatures that bind each auditor's encryption key to their account."],
  ["QoreChain SDK", "Hybrid secp256k1 + ML-DSA-87 transactions for key registration and every anchor."],
  ["QoreX", "Auditors fund their keyring from the wallet with a hybrid-signed transfer."],
];

function PrimaryLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link to={to} className="group inline-flex h-12 items-center gap-2 rounded-full bg-mint px-7 text-base font-semibold text-mint-ink transition-transform active:scale-[0.97]">
      {children}
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Link>
  );
}

export function Landing() {
  return (
    <div className="bg-midnight text-frost">
      <header className="mx-auto flex max-w-[1280px] items-center justify-between px-5 py-5 sm:px-8">
        <Wordmark />
        <nav className="flex items-center gap-6 text-sm font-medium" aria-label="Main">
          <a href="#how" className="hidden text-muted transition-colors hover:text-frost md:inline">
            Product
          </a>
          <Link to="/console/integrate" className="hidden text-muted transition-colors hover:text-frost md:inline">
            Developers
          </Link>
          <a href="#faq" className="hidden text-muted transition-colors hover:text-frost md:inline">
            FAQ
          </a>
          <a href={REPO_URL} className="hidden text-muted transition-colors hover:text-frost md:inline">
            GitHub
          </a>
          <Link to="/console" className="inline-flex h-10 items-center rounded-full bg-mint px-5 font-semibold text-mint-ink transition-transform active:scale-[0.97]">
            Open console
          </Link>
        </nav>
      </header>

      <main>
        <section className="mx-auto max-w-[1280px] px-5 pt-12 sm:px-8 lg:pt-20">
          <div className="mx-auto max-w-5xl text-center">
            <div>
              <Link to={DEMO_LINK} className="inline-flex items-center gap-2 rounded-full bg-raised px-4 py-1.5 text-sm text-frost transition-colors hover:bg-edge">
                <span className="size-1.5 rounded-full bg-mint" aria-hidden />
                Live on QoreChain testnet<span className="hidden sm:inline">. Read the demo agent's trail</span>
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
            <h1 className="mx-auto mt-8 max-w-[15ch] text-[clamp(2.75rem,6.6vw,5.75rem)] font-extrabold leading-[0.95] tracking-[-0.045em] lg:max-w-none">
              Every agent decision, on the record.
            </h1>
            <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed sm:text-xl">
              Blackbox is the flight recorder for AI agents that move money. It seals each decision for your auditors with post-quantum encryption and anchors it on
              QoreChain, so you can prove what your agent did and why, now and after Q-Day.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <PrimaryLink to={DEMO_LINK}>Audit the demo agent</PrimaryLink>
              <Link to="/console/integrate" className="inline-flex h-12 items-center rounded-full bg-raised px-7 text-base font-semibold transition-colors hover:bg-edge">
                Connect your agent
              </Link>
            </div>
          </div>

          <div className="mt-16">
            <HeroConsole />
          </div>
          <p className="mt-4 text-center text-sm text-muted">
            This window reads the real trail from testnet and decrypts it in your browser with the public demo auditor key. Press "Rewrite a record" to see an
            edited record get caught.
          </p>
        </section>

        <section aria-label="Built with" className="mx-auto mt-20 max-w-[1280px] px-5 sm:px-8">
          <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-lg font-bold tracking-tight text-muted">
            {KITS.map((kit) => (
              <li key={kit}>{kit}</li>
            ))}
          </ul>
        </section>

        <section className="mt-28 bg-frost text-midnight">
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

        <Bento />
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

        <section className="mx-auto max-w-[1280px] px-5 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-sheet p-8 sm:p-12 lg:flex-row lg:items-center">
            <div>
              <h2 className="max-w-2xl text-[clamp(1.75rem,3.5vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.03em]">Give your agent a flight recorder.</h2>
              <p className="mt-3 max-w-xl text-lg leading-relaxed text-muted">One package, one call per decision, about 0.02 QOR per record on testnet.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <PrimaryLink to="/console/integrate">Connect your agent</PrimaryLink>
              <Link to={DEMO_LINK} className="inline-flex h-12 items-center rounded-full bg-raised px-7 text-base font-semibold transition-colors hover:bg-edge">
                See the demo
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
