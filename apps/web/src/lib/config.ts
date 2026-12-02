import { TESTNET, vaultClient } from "@blackbox/recorder";

export const network = TESTNET;
export const DEMO_AGENT = import.meta.env.VITE_DEMO_AGENT ?? "";
export const REPO_URL = "https://github.com/Signor1/blackbox";

export const PUBLIC_DEMO_PHRASE = "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";
export const vault = vaultClient(import.meta.env.VITE_VAULT_URL ?? window.location.origin);

export const explorerTx = (hash: string) => `${network.explorer}/tx/${hash}`;
export const explorerAccount = (address: string) => `${network.explorer}/address/${address}`;
