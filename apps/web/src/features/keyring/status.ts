import { getBalance, hasKemKey, hasPqcKey } from "@blackbox/recorder/chain";

import { network, vault } from "../../lib/config";

export interface KeyringStatus {
  balance: bigint;
  pqcRegistered: boolean;
  kemRegistered: boolean;
  cardPublished: boolean;
}

export async function readKeyringStatus(address: string): Promise<KeyringStatus> {
  const [balance, pqcRegistered, kemRegistered, card] = await Promise.all([
    getBalance(address, network),
    hasPqcKey(address, network),
    hasKemKey(address, network),
    vault.getCard(address).catch(() => null),
  ]);
  return { balance, pqcRegistered, kemRegistered, cardPublished: Boolean(card) };
}
