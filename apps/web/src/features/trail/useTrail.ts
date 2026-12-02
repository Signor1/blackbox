import { verifyTrail, type TrailReport } from "@blackbox/recorder";
import type { SealKeyPair } from "@qorechain/qoreseal";
import { listAnchors } from "@blackbox/recorder/chain";
import { useCallback, useState } from "react";

import { network, vault } from "../../lib/config";
import { errorMessage } from "../../lib/format";

const tamperWith = (bytes: Uint8Array) => {
  const copy = Uint8Array.from(bytes);
  copy[copy.length - 1]! ^= 0x01;
  return copy;
};

export function useTrail() {
  const [report, setReport] = useState<TrailReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (agent: string, keys: SealKeyPair | undefined, tamperedSeq: number | null = null) => {
    setLoading(true);
    setError(null);
    try {
      const anchors = await listAnchors(agent, network);
      const loadEnvelope = async (hash: string) => {
        const envelope = await vault.getEnvelope(hash);
        const anchor = anchors.find((a) => a.hash === hash);
        return envelope && anchor?.seq === tamperedSeq ? tamperWith(envelope) : envelope;
      };
      setReport(await verifyTrail({ agent, chainId: network.chainId, anchors, keys, loadEnvelope }));
    } catch (err) {
      setError(errorMessage(err));
      setReport(null);
    } finally {
      setLoading(false);
    }
  }, []);

  return { report, loading, error, load };
}
