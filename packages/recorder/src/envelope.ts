import { envelopeFromText, envelopeToText, open, seal, type SealKeyPair, type SealRecipient } from "@qorechain/qoreseal";

import { canonicalJson, sha256Hex, utf8 } from "./encoding";
import { DecisionRecordSchema, type DecisionRecord } from "./record";

export const SEAL_PURPOSE = "blackbox-record";

export const recordAad = (agent: string, seq: number): Uint8Array => utf8(`blackbox|v1|${agent}|${seq}`);

export interface SealedRecord {
  envelope: Uint8Array;
  text: string;
  hash: string;
}

export function sealRecord(args: {
  record: DecisionRecord;
  recipients: SealRecipient[];
  chainId: string;
}): SealedRecord {
  if (args.recipients.length === 0) throw new Error("A record needs at least one recipient");
  const envelope = seal({
    chainId: args.chainId,
    purpose: SEAL_PURPOSE,
    recipients: args.recipients,
    plaintext: utf8(canonicalJson(args.record)),
    aad: recordAad(args.record.agent, args.record.seq),
  });
  return { envelope, text: envelopeToText(envelope), hash: sha256Hex(envelope) };
}

export function openRecord(args: {
  envelope: Uint8Array;
  keys: SealKeyPair;
  chainId: string;
  agent: string;
  seq: number;
}): DecisionRecord {
  const plaintext = open({
    chainId: args.chainId,
    purpose: SEAL_PURPOSE,
    envelope: args.envelope,
    keys: args.keys,
    aad: recordAad(args.agent, args.seq),
  });
  return DecisionRecordSchema.parse(JSON.parse(new TextDecoder().decode(plaintext)));
}

export const envelopeHash = (envelope: Uint8Array): string => sha256Hex(envelope);

export const parseEnvelopeText = (text: string): Uint8Array => envelopeFromText(text.trim());
