import { recipientOf } from "@qorechain/qoreseal";
import { describe, expect, it } from "vitest";

import { sealRecord } from "../src/envelope";
import { buildRecord } from "../src/record";
import { verifyTrail, type Anchor } from "../src/trail";
import { CHAIN_ID, identities } from "./fixtures";

const { agent, auditor, outsider } = identities();

function makeTrail(length: number) {
  const store = new Map<string, Uint8Array>();
  const anchors: Anchor[] = [];
  let prev: string | null = null;
  for (let seq = 0; seq < length; seq++) {
    const record = buildRecord(
      { intent: `Step ${seq}`, reasoning: `Because ${seq}`, inputs: { seq }, action: { type: "hold", summary: "Wait" } },
      { agent: agent.address, seq, prev },
    );
    const sealed = sealRecord({ record, recipients: [recipientOf(auditor.sealKeys)], chainId: CHAIN_ID });
    store.set(sealed.hash, sealed.envelope);
    anchors.push({ seq, hash: sealed.hash, txHash: `TX${seq}`, height: 100 + seq, timestamp: "" });
    prev = sealed.hash;
  }
  const loadEnvelope = async (hash: string) => store.get(hash) ?? null;
  return { store, anchors, loadEnvelope };
}

const verify = (t: ReturnType<typeof makeTrail>, keys = auditor.sealKeys) =>
  verifyTrail({ agent: agent.address, chainId: CHAIN_ID, anchors: t.anchors, keys, loadEnvelope: t.loadEnvelope });

describe("verifyTrail", () => {
  it("verifies an intact trail in chain order", async () => {
    const trail = makeTrail(4);
    trail.anchors.reverse();
    const report = await verify(trail);
    expect(report.intact).toBe(true);
    expect(report.verified).toBe(4);
    expect(report.entries.map((e) => e.record?.seq)).toEqual([0, 1, 2, 3]);
  });

  it("reports sealed entries without keys or for a non-recipient, and stays intact", async () => {
    const trail = makeTrail(2);
    const noKeys = await verifyTrail({ agent: agent.address, chainId: CHAIN_ID, anchors: trail.anchors, loadEnvelope: trail.loadEnvelope });
    expect(noKeys.entries.map((e) => e.status)).toEqual(["sealed", "sealed"]);
    expect(noKeys.intact).toBe(true);
    expect((await verify(trail, outsider.sealKeys)).entries[0]?.status).toBe("sealed");
  });

  it("flags a record edited in the store", async () => {
    const trail = makeTrail(3);
    const target = trail.anchors[1]!;
    const bytes = Uint8Array.from(trail.store.get(target.hash)!);
    bytes[bytes.length - 1]! ^= 1;
    trail.store.set(target.hash, bytes);
    const report = await verify(trail);
    expect(report.entries[1]?.status).toBe("tampered");
    expect(report.intact).toBe(false);
  });

  it("flags a deleted record", async () => {
    const trail = makeTrail(2);
    trail.store.delete(trail.anchors[0]!.hash);
    expect((await verify(trail)).entries[0]?.status).toBe("missing");
  });

  it("flags a gap in the anchored sequence", async () => {
    const trail = makeTrail(3);
    trail.anchors.splice(1, 1);
    const report = await verify(trail);
    expect(report.entries[1]?.status).toBe("gap");
  });

  it("flags a duplicate sequence", async () => {
    const trail = makeTrail(2);
    trail.anchors.push({ ...trail.anchors[1]!, height: 999, txHash: "DUP" });
    expect((await verify(trail)).entries[2]?.status).toBe("duplicate");
  });

  it("flags a record that skips its predecessor", async () => {
    const trail = makeTrail(2);
    const forged = buildRecord(
      { intent: "Forged", reasoning: "Rewritten history", inputs: {}, action: { type: "hold", summary: "x" } },
      { agent: agent.address, seq: 1, prev: "c".repeat(64) },
    );
    const sealed = sealRecord({ record: forged, recipients: [recipientOf(auditor.sealKeys)], chainId: CHAIN_ID });
    trail.store.set(sealed.hash, sealed.envelope);
    trail.anchors[1] = { ...trail.anchors[1]!, hash: sealed.hash };
    expect((await verify(trail)).entries[1]?.status).toBe("broken_link");
  });

  it("treats a failing store as missing", async () => {
    const trail = makeTrail(1);
    const report = await verifyTrail({
      agent: agent.address,
      chainId: CHAIN_ID,
      anchors: trail.anchors,
      keys: auditor.sealKeys,
      loadEnvelope: () => Promise.reject(new Error("down")),
    });
    expect(report.entries[0]?.status).toBe("missing");
  });
});
