import type { Anchor } from "@blackbox/recorder";

import { explorerTx } from "../../lib/config";
import { shortHash } from "../../lib/format";
import { HeroConsole } from "../landing/HeroConsole";
import { timeAgo } from "../landing/useChainPulse";
import { Container, Kicker, reveal, useInView } from "./primitives";

export function LiveDemo({ anchors }: { anchors: Anchor[] | null }) {
  const { ref, visible } = useInView<HTMLElement>();
  const recent = (anchors ?? []).slice(-8).reverse();
  const loop = [...recent, ...recent];

  return (
    <section id="demo" ref={ref} className="relative overflow-hidden py-32 lg:py-40">
      <Container>
        <div className="mb-16 grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Kicker className="mb-6">Live demo</Kicker>
            <h2 {...reveal(visible)} className={`${reveal(visible).className} font-display text-6xl leading-[0.9] tracking-tight md:text-7xl lg:text-[120px]`}>
              Watch it
              <br />
              <span className="text-muted">catch a rewrite.</span>
            </h2>
          </div>
          <p {...reveal(visible, 150)} className={`${reveal(visible, 150).className} text-xl leading-relaxed text-muted lg:col-span-5 lg:pb-4`}>
            This is the real trail of our demo treasury agent, decrypted in your browser with a public demo key. Press <span className="text-danger">Rewrite a record</span> to
            flip one byte of a stored record.
          </p>
        </div>
        <div {...reveal(visible, 250)}>
          <HeroConsole />
        </div>
      </Container>

      {recent.length > 0 && (
        <div className="mt-16 border-y border-frost/10 py-5">
          <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
            <ul className="flex w-max animate-marquee gap-10 hover:[animation-play-state:paused]">
              {loop.map((a, i) => (
                <li key={`${a.txHash}-${i}`}>
                  <a href={explorerTx(a.txHash)} target="_blank" rel="noreferrer" className="flex items-center gap-4 font-mono text-sm text-muted transition-colors hover:text-frost">
                    <span className="size-1.5 rounded-full bg-mint" aria-hidden />
                    <span className="text-frost">decision #{a.seq}</span>
                    <span>sealed {shortHash(a.hash, 6)}</span>
                    <span>block {a.height.toLocaleString("en-US")}</span>
                    <span>{timeAgo(a.timestamp)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </section>
  );
}
