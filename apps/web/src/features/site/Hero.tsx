import type { Anchor } from "@blackbox/recorder";
import { ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { DEMO_AGENT, network } from "../../lib/config";
import { timeAgo } from "../landing/useChainPulse";
import { BlurWord } from "./BlurWord";

const WORDS = ["recorded.", "sealed.", "anchored.", "verified."];
export const DEMO_LINK = `/console?agent=${DEMO_AGENT}&auditor=demo`;

export function Hero({ height, anchors }: { height: number | null; anchors: Anchor[] | null }) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % WORDS.length), 2600);
    return () => window.clearInterval(timer);
  }, []);

  const last = anchors?.at(-1);
  const stats = [
    { value: anchors ? String(anchors.length) : "…", label: "decisions anchored by the demo agent" },
    { value: height ? height.toLocaleString("en-US") : "…", label: `current block on ${network.chainId}` },
    { value: last ? timeAgo(last.timestamp) : "…", label: "since the last anchor" },
  ];

  return (
    <section className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden bg-ink">
      <div className="absolute inset-0 z-0">
        <video autoPlay muted loop playsInline poster="/media/hero-poster.webp" aria-hidden className="h-full w-full object-cover object-center opacity-80">
          <source src="/media/hero.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/30 via-transparent to-ink" />
      </div>

      <div className="pointer-events-none absolute inset-0 z-[2] opacity-20" aria-hidden>
        {Array.from({ length: 7 }, (_, i) => (
          <div key={`h${i}`} className="absolute inset-x-0 h-px bg-frost/10" style={{ top: `${12.5 * (i + 1)}%` }} />
        ))}
        {Array.from({ length: 11 }, (_, i) => (
          <div key={`v${i}`} className="absolute inset-y-0 w-px bg-frost/10" style={{ left: `${8.33 * (i + 1)}%` }} />
        ))}
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1400px] px-6 pb-10 pt-32 lg:px-12 lg:pb-40 lg:pt-36">
        <div className="lg:max-w-[62%]">
          <span className={`inline-flex items-center gap-3 font-mono text-sm text-frost/60 transition-all duration-700 ${visible ? "opacity-100" : "translate-y-4 opacity-0"}`}>
            <span className="h-px w-8 bg-frost/30" />
            The flight recorder for AI agents
          </span>
          <h1
            className={`mt-8 font-display text-[clamp(2.75rem,6.6vw,7rem)] leading-[0.92] tracking-tight transition-all duration-1000 ${
              visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
            }`}
          >
            <span className="block">Every agent decision,</span>
            <span className="block">
              <BlurWord word={WORDS[index]!} />
            </span>
          </h1>
          <p className={`mt-8 max-w-xl text-lg leading-relaxed text-frost/75 transition-all delay-200 duration-1000 ${visible ? "opacity-100" : "opacity-0"}`}>
            Blackbox keeps a tamper-proof record of what your AI agent did and why. Each record is encrypted for your auditors and fingerprinted on QoreChain, so no one
            can quietly change it later.
          </p>
          <div className={`mt-10 flex flex-wrap items-center gap-4 transition-all delay-300 duration-1000 ${visible ? "opacity-100" : "opacity-0"}`}>
            <Link to={DEMO_LINK} className="group inline-flex h-12 items-center gap-2 rounded-full bg-mint px-7 text-[15px] font-medium text-mint-ink transition-colors hover:bg-[#6ff5c2]">
              See a live trail
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <Link to="/docs" className="inline-flex h-12 items-center rounded-full border border-frost/20 px-7 text-[15px] font-medium text-frost transition-colors hover:border-frost/50">
              Read the docs
            </Link>
          </div>
        </div>
      </div>

      <div className={`relative z-10 px-6 pb-12 transition-all delay-500 duration-700 lg:absolute lg:inset-x-0 lg:bottom-12 lg:px-12 lg:pb-0 ${visible ? "opacity-100" : "opacity-0"}`}>
        <dl className="mx-auto grid max-w-[1400px] grid-cols-2 gap-x-10 gap-y-6 sm:flex sm:flex-wrap sm:items-start sm:gap-x-16">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col gap-2">
              <dd className="font-display text-3xl tabular-nums lg:text-4xl">{stat.value}</dd>
              <dt className="order-last text-xs leading-tight text-frost/50">{stat.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
