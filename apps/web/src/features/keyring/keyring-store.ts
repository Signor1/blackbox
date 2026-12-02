import { deriveIdentity, type Identity } from "@blackbox/recorder";
import { generateMnemonic } from "@qorechain/sdk";

const STORAGE_KEY = "blackbox.keyring.v1";

export function loadMnemonic(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveMnemonic(mnemonic: string): Identity {
  const identity = deriveIdentity(mnemonic);
  try {
    window.localStorage.setItem(STORAGE_KEY, mnemonic.trim());
  } catch {
    // The keyring still works for this session without storage.
  }
  return identity;
}

export function forgetMnemonic() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing stored.
  }
}

export const newMnemonic = () => generateMnemonic(256);
