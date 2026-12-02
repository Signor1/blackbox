import { verifyTrail, type TrailReport } from "@blackbox/recorder";
import type { SealKeyPair } from "@qorechain/qoreseal";
import { listAnchors } from "@blackbox/recorder";
import { useCallback, useRef, useState } from "react";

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
  const latest = useRef(0);
  const envelopes = useRef(new Map<string, Promise<Uint8Array | null>>());

  const fetchEnvelope = useCallback((hash: string) => {
    const cached = envelopes.current.get(hash);
    if (cached) return cached;
    const request = vault.getEnvelope(hash);
    envelopes.current.set(hash, request);
    request.catch(() => envelopes.current.delete(hash));
    return request;
  }, []);

  const load = useCallback(async (agent: string, keys: SealKeyPair | undefined, tamperedSeq: number | null = null) => {
    const id = ++latest.current;
    setLoading(true);
    setError(null);
    try {
      const anchors = await listAnchors(agent, network);
      const loadEnvelope = async (hash: string) => {
        const envelope = await fetchEnvelope(hash);
        const anchor = anchors.find((a) => a.hash === hash);
        return envelope && anchor?.seq === tamperedSeq ? tamperWith(envelope) : envelope;
      };
      const result = await verifyTrail({ agent, chainId: network.chainId, anchors, keys, loadEnvelope });
      if (id === latest.current) setReport(result);
    } catch (err) {
      if (id !== latest.current) return;
      setError(errorMessage(err));
      setReport(null);
    } finally {
      if (id === latest.current) setLoading(false);
    }
  }, [fetchEnvelope]);

  return { report, loading, error, load };
}
