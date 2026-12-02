import type { SealKeyPair } from "@qorechain/qoreseal";

import { envelopeHash, openRecord } from "./envelope";
import type { DecisionRecord } from "./record";

export interface Anchor {
  seq: number;
  hash: string;
  txHash: string;
  height: number;
  timestamp: string;
}

export type EntryStatus = "verified" | "sealed" | "missing" | "tampered" | "broken_link" | "gap" | "duplicate" | "invalid";

export interface TrailEntry {
  anchor: Anchor;
  status: EntryStatus;
  record?: DecisionRecord;
  issue?: string;
}

export interface TrailReport {
  entries: TrailEntry[];
  intact: boolean;
  verified: number;
}

export interface VerifyTrailArgs {
  agent: string;
  chainId: string;
  anchors: Anchor[];
  keys?: SealKeyPair;
  loadEnvelope: (hash: string) => Promise<Uint8Array | null>;
}

const PROBLEMS: ReadonlySet<EntryStatus> = new Set(["missing", "tampered", "broken_link", "gap", "duplicate", "invalid"]);

export async function verifyTrail({ agent, chainId, anchors, keys, loadEnvelope }: VerifyTrailArgs): Promise<TrailReport> {
  const ordered = [...anchors].sort((a, b) => a.height - b.height || a.seq - b.seq);
  const envelopes = await Promise.all(ordered.map((a) => loadEnvelope(a.hash).catch(() => null)));
  const seen = new Set<number>();
  const entries: TrailEntry[] = [];
  let previous: Anchor | null = null;

  ordered.forEach((anchor, i) => {
    entries.push(checkAnchor({ anchor, previous, envelope: envelopes[i] ?? null, seen, agent, chainId, keys }));
    seen.add(anchor.seq);
    previous = anchor;
  });

  return {
    entries,
    intact: entries.every((e) => !PROBLEMS.has(e.status)),
    verified: entries.filter((e) => e.status === "verified").length,
  };
}

function checkAnchor(args: {
  anchor: Anchor;
  previous: Anchor | null;
  envelope: Uint8Array | null;
  seen: Set<number>;
  agent: string;
  chainId: string;
  keys?: SealKeyPair;
}): TrailEntry {
  const { anchor, previous, envelope, seen } = args;
  if (seen.has(anchor.seq)) return { anchor, status: "duplicate", issue: `Sequence ${anchor.seq} was anchored twice` };

  const expectedSeq = previous ? previous.seq + 1 : 0;
  if (anchor.seq !== expectedSeq) {
    return { anchor, status: "gap", issue: `Expected sequence ${expectedSeq}, found ${anchor.seq}` };
  }
  if (!envelope) return { anchor, status: "missing", issue: "The sealed record is not in the store" };
  if (envelopeHash(envelope) !== anchor.hash) {
    return { anchor, status: "tampered", issue: "The stored record does not match the hash anchored on chain" };
  }
  if (!args.keys) return { anchor, status: "sealed" };

  let record: DecisionRecord;
  try {
    record = openRecord({ envelope, keys: args.keys, chainId: args.chainId, agent: args.agent, seq: anchor.seq });
  } catch {
    return { anchor, status: "sealed", issue: "This keyring is not a recipient of the record" };
  }

  if (record.agent !== args.agent || record.seq !== anchor.seq) {
    return { anchor, record, status: "invalid", issue: "The record names a different agent or sequence" };
  }
  const expectedPrev = previous?.hash ?? null;
  if (record.prev !== expectedPrev) {
    return { anchor, record, status: "broken_link", issue: "The record does not point at the previous anchored record" };
  }
  return { anchor, record, status: "verified" };
}
