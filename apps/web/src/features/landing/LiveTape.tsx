import { listAnchors, type Anchor } from "@blackbox/recorder";
import { motion } from "motion/react";
import { useEffect, useState } from "react";

import { DEMO_AGENT, explorerTx, network } from "../../lib/config";
import { formatTime, shortHash } from "../../lib/format";
import { rise } from "./motion";

export function LiveTape() {
  const [anchors, setAnchors] = useState<Anchor[] | null>(null);
  useEffect(() => {
    if (DEMO_AGENT) listAnchors(DEMO_AGENT, network).then((a) => setAnchors(a.slice(-5).reverse())).catch(() => setAnchors([]));
  }, []);

  return (
    <div className="rounded-3xl bg-sheet p-5 sm:p-7" data-ui>
      <div className="flex items-center justify-between gap-4">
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
          <motion.li key={a.txHash} custom={i} variants={rise} initial="hidden" animate="show" className="grid grid-cols-[44px_1fr_auto] items-center gap-3 rounded-xl bg-raised/70 px-4 py-3">
            <span className="font-mono text-[13px] text-muted">#{a.seq}</span>
            <span className="min-w-0">
              <span className="block truncate font-mono text-[13px] text-frost">sealed {shortHash(a.hash, 14)}</span>
              <span className="block text-xs text-muted">
                {formatTime(a.timestamp)} · block {a.height.toLocaleString("en-US")}
              </span>
            </span>
            <a href={explorerTx(a.txHash)} target="_blank" rel="noreferrer" className="text-xs font-semibold text-mint hover:underline">
              Anchor
            </a>
          </motion.li>
        ))}
        {anchors?.length === 0 && <li className="rounded-xl bg-raised/70 px-4 py-6 text-sm text-muted">No decisions anchored yet.</li>}
        {!anchors && <li className="rounded-xl bg-raised/70 px-4 py-6 text-sm text-muted">Reading the chain…</li>}
      </ol>
      <p className="mt-4 text-sm leading-relaxed text-muted">Anyone can see that these decisions happened and in what order. Only the agent's auditors can read why.</p>
    </div>
  );
}
