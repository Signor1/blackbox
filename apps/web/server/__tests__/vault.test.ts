import { buildRecord, deriveIdentity, issueRecipientCard, sealRecord, selfRecipient } from "@blackbox/recorder";
import { describe, expect, it, vi } from "vitest";

import { handleCard, handleEnvelope, MAX_ENVELOPE_CHARS, type KeyValueStore } from "../vault";

const CHAIN_ID = "qorechain-diana";
const identity = deriveIdentity("abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about");
const record = buildRecord(
  { intent: "Test", reasoning: "Because", inputs: {}, action: { type: "hold", summary: "Wait" } },
  { agent: identity.address, seq: 0, prev: null },
);
const sealed = sealRecord({ record, recipients: [selfRecipient(identity)], chainId: CHAIN_ID });

function memoryStore(): KeyValueStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return { data, get: async (k) => data.get(k) ?? null, set: async (k, v) => void data.set(k, v) };
}

const put = (body: string) => new Request("http://x", { method: "PUT", body });
const get = () => new Request("http://x");

describe("handleEnvelope", () => {
  it("stores and serves an envelope under its hash", async () => {
    const store = memoryStore();
    expect((await handleEnvelope(put(sealed.text), sealed.hash, store)).status).toBe(201);
    const res = await handleEnvelope(get(), sealed.hash, store);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe(sealed.text);
    expect(res.headers.get("access-control-allow-origin")).toBe("*");
  });

  it("refuses an envelope under the wrong hash", async () => {
    const res = await handleEnvelope(put(sealed.text), "0".repeat(64), memoryStore());
    expect(res.status).toBe(422);
  });

  it("never overwrites a stored envelope", async () => {
    const store = memoryStore();
    store.data.set(sealed.hash, "original");
    await handleEnvelope(put(sealed.text), sealed.hash, store);
    expect(store.data.get(sealed.hash)).toBe("original");
  });

  it.each([
    ["a malformed hash", "nothex", "x", 400],
    ["a non-envelope body", "a".repeat(64), "hello", 400],
    ["an oversized body", "a".repeat(64), "q".repeat(MAX_ENVELOPE_CHARS + 1), 413],
  ])("rejects %s", async (_, hash, body, status) => {
    expect((await handleEnvelope(put(body), hash, memoryStore())).status).toBe(status);
  });

  it("returns 404 and 405", async () => {
    expect((await handleEnvelope(get(), sealed.hash, memoryStore())).status).toBe(404);
    expect((await handleEnvelope(new Request("http://x", { method: "DELETE" }), sealed.hash, memoryStore())).status).toBe(405);
  });
});

describe("handleCard", () => {
  const card = issueRecipientCard(identity, CHAIN_ID);

  it("stores a card the verifier accepts", async () => {
    const store = memoryStore();
    const verify = vi.fn().mockResolvedValue(undefined);
    expect((await handleCard(put(JSON.stringify(card)), identity.address, store, verify)).status).toBe(201);
    expect(verify).toHaveBeenCalledOnce();
    const res = await handleCard(get(), identity.address, store, verify);
    expect(JSON.parse(await res.text())).toEqual(card);
  });

  it("rejects a card the chain does not back", async () => {
    const verify = vi.fn().mockRejectedValue(new Error("CARD_INVALID"));
    const res = await handleCard(put(JSON.stringify(card)), identity.address, memoryStore(), verify);
    expect(res.status).toBe(422);
  });

  it("rejects a card filed under another address", async () => {
    const other = deriveIdentity("legal winner thank year wave sausage worth useful legal winner thank yellow");
    const res = await handleCard(put(JSON.stringify(card)), other.address, memoryStore(), vi.fn());
    expect(res.status).toBe(422);
  });

  it("rejects bad input", async () => {
    expect((await handleCard(put("{"), identity.address, memoryStore(), vi.fn())).status).toBe(400);
    expect((await handleCard(get(), "cosmos1xyz", memoryStore(), vi.fn())).status).toBe(400);
  });
});
