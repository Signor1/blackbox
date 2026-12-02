import type { RecipientCard } from "@qorechain/qoreseal";

import { parseEnvelopeText } from "./envelope";

export interface VaultClient {
  putEnvelope(hash: string, text: string): Promise<void>;
  getEnvelope(hash: string): Promise<Uint8Array | null>;
  putCard(card: RecipientCard): Promise<void>;
  getCard(address: string): Promise<RecipientCard | null>;
}

async function ensureOk(res: Response): Promise<Response> {
  if (res.ok) return res;
  const body = (await res.json().catch(() => ({}))) as { error?: string };
  throw new Error(body.error ?? `Vault request failed with HTTP ${res.status}`);
}

export function vaultClient(baseUrl: string, fetchImpl: typeof fetch = fetch): VaultClient {
  const url = (path: string) => `${baseUrl.replace(/\/$/, "")}/api/${path}`;
  return {
    async putEnvelope(hash, text) {
      await ensureOk(await fetchImpl(url(`envelopes/${hash}`), { method: "PUT", body: text }));
    },
    async getEnvelope(hash) {
      const res = await fetchImpl(url(`envelopes/${hash}`));
      if (res.status === 404) return null;
      return parseEnvelopeText(await (await ensureOk(res)).text());
    },
    async putCard(card) {
      await ensureOk(await fetchImpl(url(`cards/${card.address}`), { method: "PUT", body: JSON.stringify(card) }));
    },
    async getCard(address) {
      const res = await fetchImpl(url(`cards/${address}`));
      if (res.status === 404) return null;
      return (await (await ensureOk(res)).json()) as RecipientCard;
    },
  };
}
