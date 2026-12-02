import type { QorexNativeProvider } from "@qorechain/qorex-types";
import { qorechainRegistry } from "@qorechain/sdk";

import { network } from "../../lib/config";

export const getQorex = (): QorexNativeProvider | null => window.qorex?.native ?? null;

export async function connectQorex(): Promise<string> {
  const qorex = getQorex();
  if (!qorex) throw new Error("QoreX is not installed in this browser");
  await qorex.enable(network.chainId);
  const key = await qorex.getKey(network.chainId);
  return key.bech32Address;
}

const registry = qorechainRegistry();

export async function sendWithQorex(args: { from: string; to: string; uqor: bigint; memo: string }): Promise<string> {
  const qorex = getQorex();
  if (!qorex) throw new Error("QoreX is not installed in this browser");
  const value = registry.encode({
    typeUrl: "/cosmos.bank.v1beta1.MsgSend",
    value: { fromAddress: args.from, toAddress: args.to, amount: [{ denom: "uqor", amount: args.uqor.toString() }] },
  });
  const result = await qorex.signAndBroadcast({
    chainId: network.chainId,
    messages: [{ typeUrl: "/cosmos.bank.v1beta1.MsgSend", value }],
    memo: args.memo,
    gasLimit: 300000,
  });
  if (result.code !== 0) throw new Error(`QoreX broadcast failed with code ${result.code}`);
  return result.txHash;
}
