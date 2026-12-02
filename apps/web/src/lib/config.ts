import { TESTNET } from "@blackbox/recorder/chain";
import { vaultClient } from "@blackbox/recorder";

export const network = TESTNET;
export const DEMO_AGENT = import.meta.env.VITE_DEMO_AGENT ?? "";
export const vault = vaultClient(import.meta.env.VITE_VAULT_URL ?? window.location.origin);

export const explorerTx = (hash: string) => `${network.explorer}/tx/${hash}`;
export const explorerAccount = (address: string) => `${network.explorer}/address/${address}`;
