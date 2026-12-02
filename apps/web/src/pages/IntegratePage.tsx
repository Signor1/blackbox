import { CodeBlock } from "../components/CodeBlock";
import { Shell } from "../components/Shell";
import { REPO_URL } from "../lib/config";

const INSTALL = `git clone ${REPO_URL}
cd blackbox && pnpm install && pnpm --filter @blackbox/recorder build`;

const RECORD = `import { deriveIdentity, vaultClient } from "@blackbox/recorder";
import { createFlightRecorder } from "@blackbox/recorder/agent";
import { connectSigner, ensureKeys } from "@blackbox/recorder/chain";

const identity = deriveIdentity(process.env.AGENT_MNEMONIC!);
const tx = await connectSigner(identity);          // hybrid secp256k1 + ML-DSA-87
await ensureKeys(tx, identity);                    // ML-DSA-87 with proof of possession, ML-KEM-1024

const recorder = await createFlightRecorder({
  identity,
  tx,
  vault: vaultClient("${typeof window === "undefined" ? "" : window.location.origin}"),
  auditors: ["qor1…your auditor"],                 // recipient cards are checked on chain
});

const payment = await tx.bankSend(vendor, [{ denom: "uqor", amount: "250000" }]);
await recorder.record({
  intent: "Pay the December hosting invoice",
  reasoning: "Balance 10.3 QOR; paying keeps the 5 QOR reserve.",
  inputs: { balanceUqor: "10324357", reserveUqor: "5000000" },
  action: { type: "transfer", summary: "Paid 0.25 QOR", txHash: payment.transactionHash },
});`;

const CLI = `cd apps/agent
export AGENT_MNEMONIC="…" VAULT_URL=${typeof window === "undefined" ? "" : window.location.origin}
export AUDITORS=qor1… PAYEE=qor1…
pnpm agent setup      # register keys, publish the agent's recipient card
pnpm agent run        # settle the demo invoice queue and record every decision
AGENT_MNEMONIC="<auditor phrase>" pnpm agent verify <agent qor1>`;

const STEPS = [
  {
    title: "Give the agent a hybrid account",
    body: "One recovery phrase yields the agent's qor1 account, its ML-DSA-87 key and its ML-KEM-1024 key. ensureKeys registers both on chain; every later transaction is hybrid-signed.",
  },
  {
    title: "Name its auditors",
    body: "Each auditor sets up a keyring in this console. The recorder fetches their recipient cards and verifies them against the keys on chain before sealing anything to them.",
  },
  {
    title: "Record after every action",
    body: "One call seals the decision, stores the ciphertext under its SHA-256 and anchors the hash with the next sequence number. A failed anchor throws, so a decision is never silently lost.",
  },
];

export function IntegratePage() {
  return (
    <Shell title="Connect an agent">
      <div className="grid gap-10 xl:grid-cols-[360px_minmax(0,1fr)]">
        <ol className="space-y-8">
          {STEPS.map((step) => (
            <li key={step.title}>
              <h2 className="text-base font-semibold">{step.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
          <li className="rounded-2xl bg-raised/60 p-5 text-sm leading-relaxed text-muted">
            Fees on testnet: about 0.12 QOR once for key registration, then about 0.02 QOR per recorded decision.
          </li>
        </ol>
        <div className="min-w-0 space-y-5">
          <CodeBlock label="Install" code={INSTALL} />
          <CodeBlock label="Record a decision (TypeScript)" code={RECORD} />
          <CodeBlock label="Or run the demo agent" code={CLI} />
        </div>
      </div>
    </Shell>
  );
}
