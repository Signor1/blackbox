import { resolveRecipient } from "@qorechain/qoreseal/network";
import type { RecipientCard, SealRecipient } from "@qorechain/qoreseal";
import {
  createClient,
  directSignerFromPrivateKey,
  ensurePqcRegistered,
  msg,
  searchTxs,
  type QoreChainClient,
  type TxClient,
} from "@qorechain/sdk";

import type { Identity } from "./identity";
import { decodeMemo, encodeMemo } from "./memo";
import type { Anchor } from "./trail";

export const TESTNET = {
  chainId: "qorechain-diana",
  rest: "https://api-testnet.qore.host",
  rpc: "https://rpc-testnet.qore.host",
  explorer: "https://explore.qore.network/qorechain-diana",
} as const;

export type Network = { chainId: string; rest: string; rpc: string; explorer: string };

const ML_KEM_1024 = 2;
const KEY_FEE = { amount: [{ denom: "uqor", amount: "60000" }], gas: "600000" };

export function readClient(network: Network = TESTNET): QoreChainClient {
  return createClient({ network: "testnet", endpoints: { rest: network.rest, rpc: network.rpc } });
}

export async function connectSigner(identity: Identity, network: Network = TESTNET): Promise<TxClient> {
  const signer = await directSignerFromPrivateKey(identity.classicalKey.privateKey, "qor");
  return readClient(network).connectTx(signer, { pqcKeypair: identity.pqKey });
}

export async function getBalance(address: string, network: Network = TESTNET): Promise<bigint> {
  const res = await fetch(`${network.rest}/cosmos/bank/v1beta1/balances/${address}/by_denom?denom=uqor`);
  if (!res.ok) return 0n;
  const body = (await res.json()) as { balance?: { amount?: string } };
  return BigInt(body.balance?.amount ?? "0");
}

export async function hasKemKey(address: string, network: Network = TESTNET): Promise<boolean> {
  const res = await fetch(`${network.rest}/qorechain/pqc/v1/kem/${address}`);
  return res.ok;
}

export async function ensureKeys(tx: TxClient, identity: Identity, network: Network = TESTNET): Promise<{ registeredKem: boolean }> {
  await ensurePqcRegistered(tx, { pqcKeypair: identity.pqKey, rest: network.rest, fee: KEY_FEE });
  if (await hasKemKey(identity.address, network)) return { registeredKem: false };
  await tx.signAndBroadcast(
    [msg.pqc.registerKemKey(kemKeyMessage(identity))],
    KEY_FEE,
  );
  return { registeredKem: true };
}

type KemKeyMessage = Parameters<typeof msg.pqc.registerKemKey>[0];

const kemKeyMessage = (identity: Identity): KemKeyMessage =>
  ({ sender: identity.address, algorithmId: ML_KEM_1024, publicKey: identity.sealKeys.mlkemPublicKey }) as KemKeyMessage;

export async function anchorRecord(tx: TxClient, args: { agent: string; seq: number; hash: string }): Promise<string> {
  const memo = encodeMemo({ seq: args.seq, hash: args.hash });
  const result = await tx.bankSend(args.agent, [{ denom: "uqor", amount: "1" }], { memo });
  return result.transactionHash;
}

export async function listAnchors(agent: string, network: Network = TESTNET): Promise<Anchor[]> {
  const client = readClient(network);
  const anchors: Anchor[] = [];
  for (let page = 1; page <= 10; page++) {
    const res = await searchTxs(client.rest, { "message.sender": agent }, { page, limit: 100, orderBy: "asc" });
    const txs = res.tx_responses ?? [];
    for (const tx of txs) {
      const anchor = tx ? toAnchor(tx as TxResponse) : null;
      if (anchor) anchors.push(anchor);
    }
    if (txs.length < 100) break;
  }
  return anchors;
}

type TxResponse = { txhash?: string; height?: string; timestamp?: string; code?: number; tx?: unknown };

function toAnchor(tx: TxResponse): Anchor | null {
  if (tx.code) return null;
  const memo = (tx.tx as { body?: { memo?: string } } | undefined)?.body?.memo ?? "";
  const decoded = decodeMemo(memo);
  if (!decoded || !tx.txhash) return null;
  return { ...decoded, txHash: tx.txhash, height: Number(tx.height ?? 0), timestamp: tx.timestamp ?? "" };
}

export const resolveAuditor = (card: RecipientCard, network: Network = TESTNET): Promise<SealRecipient> =>
  resolveRecipient({ rest: network.rest, chainId: network.chainId, address: card.address, card });
