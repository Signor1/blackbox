import { deriveIdentity, type Identity } from "../src/identity";

export const CHAIN_ID = "qorechain-diana";

const AGENT_MNEMONIC =
  "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";
const AUDITOR_MNEMONIC =
  "legal winner thank year wave sausage worth useful legal winner thank yellow";
const OUTSIDER_MNEMONIC =
  "letter advice cage absurd amount doctor acoustic avoid letter advice cage above";

let cache: { agent: Identity; auditor: Identity; outsider: Identity } | undefined;

export function identities() {
  cache ??= {
    agent: deriveIdentity(AGENT_MNEMONIC),
    auditor: deriveIdentity(AUDITOR_MNEMONIC),
    outsider: deriveIdentity(OUTSIDER_MNEMONIC),
  };
  return cache;
}
