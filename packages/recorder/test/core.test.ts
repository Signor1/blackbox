import { deriveNativeAccount } from "@qorechain/sdk";
import { recipientOf, verifyRecipientCard } from "@qorechain/qoreseal";
import { describe, expect, it } from "vitest";

import { canonicalJson } from "../src/encoding";
import { openRecord, sealRecord } from "../src/envelope";
import { issueRecipientCard } from "../src/identity";
import { decodeMemo, encodeMemo } from "../src/memo";
import { buildRecord } from "../src/record";
import { CHAIN_ID, identities } from "./fixtures";

const sampleInput = {
  intent: "Rebalance treasury",
  reasoning: "fUSD share fell below 40%, so buy 50 fUSD.",
  inputs: { fusdShare: 0.37, threshold: 0.4 },
  action: { type: "transfer" as const, summary: "Send 50 fUSD to the pool" },
};

describe("canonicalJson", () => {
  it("sorts keys at every depth and drops undefined", () => {
    expect(canonicalJson({ b: 1, a: { d: [2, { z: 1, y: 2 }], c: undefined } })).toBe('{"a":{"d":[2,{"y":2,"z":1}]},"b":1}');
  });
});

describe("memo", () => {
  const hash = "a".repeat(64);
  it("round-trips", () => {
    expect(decodeMemo(encodeMemo({ seq: 42, hash }))).toEqual({ seq: 42, hash });
  });
  it("fits the 256-byte memo limit", () => {
    expect(encodeMemo({ seq: 9_999_999_999, hash }).length).toBeLessThanOrEqual(256);
  });
  it.each(["", "bbx1:01:" + hash, "bbx1:1:" + hash.toUpperCase(), "bbx2:1:" + hash, `bbx1:-1:${hash}`, `bbx1:1:${hash}x`])(
    "rejects %s",
    (memo) => expect(decodeMemo(memo)).toBeNull(),
  );
  it("refuses to encode bad input", () => {
    expect(() => encodeMemo({ seq: -1, hash })).toThrow();
    expect(() => encodeMemo({ seq: 1, hash: "xyz" })).toThrow();
  });
});

describe("record", () => {
  it("fills the context and validates", () => {
    const { agent } = identities();
    const record = buildRecord(sampleInput, { agent: agent.address, seq: 0, prev: null });
    expect(record).toMatchObject({ v: 1, seq: 0, prev: null, agent: agent.address });
    expect(() => new Date(record.at).toISOString()).not.toThrow();
  });
  it("rejects a malformed previous hash or address", () => {
    const { agent } = identities();
    expect(() => buildRecord(sampleInput, { agent: agent.address, seq: 1, prev: "nope" })).toThrow();
    expect(() => buildRecord(sampleInput, { agent: "cosmos1abc", seq: 0, prev: null })).toThrow();
  });
});

describe("identity", () => {
  it("matches the address the QoreChain SDK derives", async () => {
    const { agent } = identities();
    const sdk = await deriveNativeAccount(
      "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about",
    );
    expect(agent.address).toBe(sdk.address);
  });
  it("issues a recipient card that verifies against the right keys", () => {
    const { auditor } = identities();
    const card = issueRecipientCard(auditor, CHAIN_ID);
    expect(card.address).toBe(auditor.address);
    const recipient = verifyRecipientCard({
      card,
      chainId: CHAIN_ID,
      mlkemPublicKey: auditor.sealKeys.mlkemPublicKey,
      pqPublicKey: auditor.pqKey.publicKey,
    });
    expect(recipient.mlkemPublicKey).toEqual(auditor.sealKeys.mlkemPublicKey);
  });
});

describe("envelope", () => {
  const { agent, auditor, outsider } = identities();
  const record = buildRecord(sampleInput, { agent: agent.address, seq: 3, prev: "b".repeat(64) });
  const sealed = sealRecord({ record, recipients: [recipientOf(auditor.sealKeys), recipientOf(agent.sealKeys)], chainId: CHAIN_ID });
  const openAs = (keys = auditor.sealKeys, seq = 3, chainId = CHAIN_ID) =>
    openRecord({ envelope: sealed.envelope, keys, chainId, agent: agent.address, seq });

  it("opens for every recipient", () => {
    expect(openAs()).toEqual(record);
    expect(openAs(agent.sealKeys)).toEqual(record);
  });
  it("does not open for an outsider", () => expect(() => openAs(outsider.sealKeys)).toThrow());
  it("is bound to its sequence and chain", () => {
    expect(() => openAs(auditor.sealKeys, 4)).toThrow();
    expect(() => openAs(auditor.sealKeys, 3, "qorechain-vladi")).toThrow();
  });
  it("hides the plaintext", () => {
    expect(new TextDecoder().decode(sealed.envelope)).not.toContain("Rebalance");
    expect(sealed.text.startsWith("qoreseal:")).toBe(true);
    expect(sealed.hash).toMatch(/^[0-9a-f]{64}$/);
  });
  it("needs a recipient", () => {
    expect(() => sealRecord({ record, recipients: [], chainId: CHAIN_ID })).toThrow();
  });
});
