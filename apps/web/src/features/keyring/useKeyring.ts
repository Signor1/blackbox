import { issueRecipientCard, type Identity } from "@blackbox/recorder";
import { connectSigner, ensureKeys } from "@blackbox/recorder/chain";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { network, PUBLIC_DEMO_PHRASE, vault } from "../../lib/config";
import { errorMessage } from "../../lib/format";
import { forgetMnemonic, loadMnemonic, newMnemonic, saveMnemonic } from "./keyring-store";
import { readKeyringStatus, type KeyringStatus } from "./status";

export type KeyringStep = "idle" | "registering" | "publishing";

export function useKeyring() {
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [mnemonic, setMnemonic] = useState<string | null>(null);
  const [status, setStatus] = useState<KeyringStatus | null>(null);
  const [step, setStep] = useState<KeyringStep>("idle");
  const [error, setError] = useState<string | null>(null);

  const adopt = useCallback((phrase: string) => {
    setError(null);
    try {
      setIdentity(saveMnemonic(phrase));
      setMnemonic(phrase.trim());
    } catch {
      setError("That is not a valid recovery phrase");
    }
  }, []);

  useEffect(() => {
    const stored = loadMnemonic();
    if (stored) adopt(stored);
  }, [adopt]);

  const refresh = useCallback(async () => {
    if (!identity) return;
    try {
      setStatus(await readKeyringStatus(identity.address));
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [identity]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const activate = useCallback(async () => {
    if (!identity) return;
    setError(null);
    try {
      setStep("registering");
      await ensureKeys(await connectSigner(identity, network), identity, network);
      setStep("publishing");
      await vault.putCard(issueRecipientCard(identity, network.chainId));
      toast.success("Keys registered on QoreChain", { description: "Agents can now seal records to you." });
    } catch (err) {
      setError(errorMessage(err));
      toast.error("Key registration failed", { description: errorMessage(err) });
    } finally {
      setStep("idle");
      await refresh();
    }
  }, [identity, refresh]);

  const forget = useCallback(() => {
    forgetMnemonic();
    setIdentity(null);
    setMnemonic(null);
    setStatus(null);
  }, []);

  const isDemo = mnemonic === PUBLIC_DEMO_PHRASE;
  const useDemo = useCallback(() => adopt(PUBLIC_DEMO_PHRASE), [adopt]);

  return { identity, mnemonic, status, step, error, isDemo, create: () => adopt(newMnemonic()), adopt, useDemo, activate, refresh, forget };
}

export type Keyring = ReturnType<typeof useKeyring>;
