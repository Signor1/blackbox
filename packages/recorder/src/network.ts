import { resolveRecipient } from "@qorechain/qoreseal/network";
import type { RecipientCard, SealRecipient } from "@qorechain/qoreseal";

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
