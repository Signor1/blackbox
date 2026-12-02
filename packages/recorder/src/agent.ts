import type { SealRecipient } from "@qorechain/qoreseal";
import type { TxClient } from "@qorechain/sdk";

import { anchorRecord, listAnchors, resolveAuditor, TESTNET, type Network } from "./chain";
import { sealRecord } from "./envelope";
import { selfRecipient, type Identity } from "./identity";
import { buildRecord, type DecisionInput, type DecisionRecord } from "./record";
import type { VaultClient } from "./vault-client";

export interface RecordedDecision {
  record: DecisionRecord;
  envelopeHash: string;
  anchorTx: string;
}

export interface FlightRecorder {
  record(input: DecisionInput): Promise<RecordedDecision>;
}

export async function createFlightRecorder(args: {
  identity: Identity;
  tx: TxClient;
  vault: VaultClient;
  auditors: string[];
  network?: Network;
}): Promise<FlightRecorder> {
  const network = args.network ?? TESTNET;
  const recipients = [selfRecipient(args.identity), ...(await resolveAuditors(args.auditors, args.vault, network))];
  const anchors = await listAnchors(args.identity.address, network);
  const last = anchors.at(-1);
  let head = { seq: last ? last.seq + 1 : 0, prev: last?.hash ?? null };

  return {
    async record(input) {
      const record = buildRecord(input, { agent: args.identity.address, ...head });
      const sealed = sealRecord({ record, recipients, chainId: network.chainId });
      await args.vault.putEnvelope(sealed.hash, sealed.text);
      const anchorTx = await anchorRecord(args.tx, { agent: args.identity.address, seq: record.seq, hash: sealed.hash });
      head = { seq: record.seq + 1, prev: sealed.hash };
      return { record, envelopeHash: sealed.hash, anchorTx };
    },
  };
}

async function resolveAuditors(addresses: string[], vault: VaultClient, network: Network): Promise<SealRecipient[]> {
  return Promise.all(
    addresses.map(async (address) => {
      const card = await vault.getCard(address);
      if (!card) throw new Error(`Auditor ${address} has not published a recipient card`);
      return resolveAuditor(card, network);
    }),
  );
}
