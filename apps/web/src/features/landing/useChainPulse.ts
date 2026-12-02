import { listAnchors, type Anchor } from "@blackbox/recorder";
import { useEffect, useState } from "react";

import { DEMO_AGENT, network } from "../../lib/config";

const BLOCK_POLL_MS = 6000;

async function latestHeight(): Promise<number | null> {
  const res = await fetch(`${network.rest}/cosmos/base/tendermint/v1beta1/blocks/latest`);
  if (!res.ok) return null;
  const body = (await res.json()) as { block?: { header?: { height?: string } } };
  return Number(body.block?.header?.height ?? 0) || null;
}

export function useChainPulse() {
  const [height, setHeight] = useState<number | null>(null);
  const [anchors, setAnchors] = useState<Anchor[] | null>(null);

  useEffect(() => {
    let alive = true;
    const tick = () => latestHeight().then((h) => alive && h && setHeight(h)).catch(() => undefined);
    tick();
    const timer = window.setInterval(tick, BLOCK_POLL_MS);
    if (DEMO_AGENT) listAnchors(DEMO_AGENT, network).then((a) => alive && setAnchors(a)).catch(() => alive && setAnchors([]));
    return () => {
      alive = false;
      window.clearInterval(timer);
    };
  }, []);

  return { height, anchors };
}

export function timeAgo(iso: string): string {
  const seconds = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 90) return "just now";
  if (seconds < 3600) return `${Math.round(seconds / 60)} min ago`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)} h ago`;
  return `${Math.round(seconds / 86400)} d ago`;
}
