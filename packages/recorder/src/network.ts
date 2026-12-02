import { resolveRecipient } from "@qorechain/qoreseal/network";
import type { RecipientCard, SealRecipient } from "@qorechain/qoreseal";

import { decodeMemo } from "./memo";
import type { Anchor } from "./trail";

export interface Network {
  chainId: string;
  rest: string;
  rpc: string;
  explorer: string;
}

export const TESTNET: Network = {
  chainId: "qorechain-diana",
  rest: "https://api-testnet.qore.host",
  rpc: "https://rpc-testnet.qore.host",
  explorer: "https://explore.qore.network",
};

export const resolveAuditor = (card: RecipientCard, network: Network = TESTNET): Promise<SealRecipient> =>
  resolveRecipient({ rest: network.rest, chainId: network.chainId, address: card.address, card });

const PAGE_SIZE = 100;
const MAX_PAGES = 10;

type TxResponse = { txhash?: string; height?: string; timestamp?: string; code?: number; tx?: { body?: { memo?: string } } };

export async function listAnchors(agent: string, network: Network = TESTNET): Promise<Anchor[]> {
  const anchors: Anchor[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const query = new URLSearchParams({ query: `message.sender='${agent}'`, page: String(page), limit: String(PAGE_SIZE), order_by: "ORDER_BY_ASC" });
    const res = await fetch(`${network.rest}/cosmos/tx/v1beta1/txs?${query}`);
    if (!res.ok) throw new Error(`Could not read the agent's transactions (HTTP ${res.status})`);
    const txs = ((await res.json()) as { tx_responses?: TxResponse[] }).tx_responses ?? [];
    for (const tx of txs) {
      const anchor = toAnchor(tx);
      if (anchor) anchors.push(anchor);
    }
    if (txs.length < PAGE_SIZE) break;
  }
  return anchors;
}

function toAnchor(tx: TxResponse): Anchor | null {
  if (tx.code || !tx.txhash) return null;
  const decoded = decodeMemo(tx.tx?.body?.memo ?? "");
  return decoded && { ...decoded, txHash: tx.txhash, height: Number(tx.height ?? 0), timestamp: tx.timestamp ?? "" };
}
