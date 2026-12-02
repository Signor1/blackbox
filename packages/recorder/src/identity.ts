import {
  addressFromPublicKey,
  deriveCanonicalPqKey,
  deriveClassicalKey,
  type ClassicalKey,
  type PqKeyPair,
} from "@qorechain/qoresign";
import { deriveSealKeys, recipientOf, signRecipientCard, type RecipientCard, type SealKeyPair } from "@qorechain/qoreseal";

export interface Identity {
  address: string;
  classicalKey: ClassicalKey;
  pqKey: PqKeyPair;
  sealKeys: SealKeyPair;
}

export function deriveIdentity(mnemonic: string): Identity {
  const classicalKey = deriveClassicalKey({ mnemonic: mnemonic.trim() });
  const { bech32: address } = addressFromPublicKey(classicalKey.publicKey, classicalKey.type);
  return {
    address,
    classicalKey,
    pqKey: deriveCanonicalPqKey({ mnemonic: mnemonic.trim(), address }),
    sealKeys: deriveSealKeys({ mnemonic: mnemonic.trim() }),
  };
}

export const selfRecipient = (identity: Identity) => recipientOf(identity.sealKeys);

export const issueRecipientCard = (identity: Identity, chainId: string): RecipientCard =>
  signRecipientCard({
    chainId,
    address: identity.address,
    keys: identity.sealKeys,
    classicalKey: identity.classicalKey,
    pqKey: identity.pqKey,
  });
