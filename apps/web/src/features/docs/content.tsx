import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { Code } from "../../components/Code";

export interface DocSection {
  id: string;
  group: string;
  title: string;
  body: ReactNode;
}

const P = ({ children }: { children: ReactNode }) => <p className="my-4 text-[16px] leading-relaxed text-frost/85">{children}</p>;
const C = ({ children }: { children: ReactNode }) => <code className="rounded bg-frost/10 px-1.5 py-0.5 font-mono text-[13px] text-mint">{children}</code>;

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="my-6 overflow-x-auto rounded-lg border border-frost/10">
      <table className="w-full min-w-[520px] text-left text-sm">
        <thead className="bg-frost/[0.03] font-mono text-xs text-muted">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-4 py-3 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-frost/10 align-top">
              {row.map((cell, j) => (
                <td key={j} className="px-4 py-3 leading-relaxed">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const SECTIONS: DocSection[] = [
  {
    id: "introduction",
    group: "Getting started",
    title: "Introduction",
    body: (
      <>
        <P>
          Blackbox is a flight recorder for AI agents. After your agent acts, it calls <C>record()</C>. Blackbox encrypts the decision for your auditors with ML-KEM-1024,
          stores the ciphertext, and puts its fingerprint on QoreChain in a transaction signed with ML-DSA-87.
        </P>
        <P>Auditors open the trail in the console. It decrypts in their browser and flags any record that was edited, deleted, skipped or duplicated.</P>
        <Table
          head={["Part", "What it does"]}
          rows={[
            [<C key="a">@blackbox/recorder</C>, "The library: record format, sealing, anchoring and the trail verifier."],
            [<C key="b">apps/web</C>, "The console and this site. Also hosts the sealed store as two Netlify functions."],
            [<C key="c">apps/agent</C>, "A demo treasury agent and a CLI for setup, recording and verification."],
          ]}
        />
      </>
    ),
  },
  {
    id: "quickstart",
    group: "Getting started",
    title: "Quickstart",
    body: (
      <>
        <P>You need Node 20 or newer, pnpm 10, and a testnet account with about 1 QOR. Get test QOR from the QoreChain faucet or send it from QoreX.</P>
        <Code title="Install" language="bash" code={`git clone https://github.com/Signor1/blackbox
cd blackbox
pnpm install
pnpm --filter @blackbox/recorder build`} />
        <Code title="Register the agent's keys" language="bash" code={`cd apps/agent
export AGENT_MNEMONIC="<24 words of a funded testnet account>"
export VAULT_URL=https://blackbox-qorechain.netlify.app
export AUDITORS=qor1...auditor PAYEE=qor1...vendor

pnpm agent address   # fund this address first
pnpm agent setup     # registers ML-DSA-87 + ML-KEM-1024 keys`} />
        <Code title="Record and verify" language="bash" code={`pnpm agent run      # settles the demo invoices and records each decision
AGENT_MNEMONIC="<auditor phrase>" pnpm agent verify qor1...agent`} />
        <P>
          Then open the <Link to="/console" className="text-mint hover:underline">console</Link>, paste the agent's address and read its trail.
        </P>
      </>
    ),
  },
  {
    id: "records",
    group: "Concepts",
    title: "Decision records",
    body: (
      <>
        <P>A record is a small JSON document. It is validated with zod and serialised with sorted keys, so the same record always produces the same bytes.</P>
        <Code title="DecisionRecord" language="ts" code={`interface DecisionRecord {
  v: 1;
  agent: string;          // qor1 address of the agent
  seq: number;            // 0, 1, 2, ... no gaps allowed
  prev: string | null;    // SHA-256 of the previous sealed record
  at: string;             // ISO time of the decision
  intent: string;         // what the agent set out to do
  reasoning: string;      // why it did what it did
  inputs: Record<string, string | number | boolean>;
  action: { type: "transfer" | "contract_call" | "hold" | "other"; summary: string; txHash?: string };
  model?: string;         // policy or model that decided
}`} />
      </>
    ),
  },
  {
    id: "sealing",
    group: "Concepts",
    title: "Sealing",
    body: (
      <>
        <P>
          Records are sealed with QoreSeal in hybrid mode: ML-KEM-1024 plus X25519, one entry per recipient. The agent is always a recipient, so the operator can read its
          own trail.
        </P>
        <P>
          The envelope's additional data is <C>blackbox|v1|&lt;agent&gt;|&lt;seq&gt;</C>. A record can't be opened under another agent, sequence or chain, so it can't be
          moved to a different place in the trail.
        </P>
        <P>Before sealing to an auditor, the recorder checks the auditor's recipient card against the ML-DSA-87 and ML-KEM-1024 keys registered on chain.</P>
      </>
    ),
  },
  {
    id: "anchors",
    group: "Concepts",
    title: "Anchors",
    body: (
      <>
        <P>Each sealed record is stored under its SHA-256. The agent then sends 1 uqor to itself with this memo:</P>
        <Code title="Memo format" language="text" code={`bbx1:<seq>:<sha256 of the envelope>`} />
        <P>
          The transaction is hybrid-signed, so it carries a <C>/qorechain.pqc.v1.PQCHybridSignature</C> layer and emits <C>pqc_hybrid_verify status=verified</C>. Anyone can
          list the anchors of an agent with the REST tx search.
        </P>
      </>
    ),
  },
  {
    id: "verification",
    group: "Concepts",
    title: "Verification",
    body: (
      <>
        <P>The verifier rebuilds the trail from the chain and checks every record in order.</P>
        <Table
          head={["Status", "Meaning"]}
          rows={[
            [<C key="1">verified</C>, "Matches its anchor, links to the record before it, decrypted with your key."],
            [<C key="2">sealed</C>, "Matches its anchor, but your key is not a recipient."],
            [<C key="3">tampered</C>, "The stored record no longer matches the hash on chain."],
            [<C key="4">missing</C>, "Anchored on chain, but gone from the store."],
            [<C key="5">gap</C>, "A sequence number was skipped."],
            [<C key="6">duplicate</C>, "The same sequence was anchored twice."],
            [<C key="7">broken_link</C>, "The record does not point at the one before it."],
          ]}
        />
      </>
    ),
  },
  {
    id: "add-to-agent",
    group: "Guides",
    title: "Add Blackbox to an agent",
    body: (
      <>
        <P>Create the recorder once, then call it after each action. If storing or anchoring fails, the call throws, so you never lose a decision without knowing.</P>
        <Code title="agent.ts" language="ts" code={`import { deriveIdentity, vaultClient } from "@blackbox/recorder";
import { createFlightRecorder } from "@blackbox/recorder/agent";
import { connectSigner, ensureKeys } from "@blackbox/recorder/chain";

const identity = deriveIdentity(process.env.AGENT_MNEMONIC!);
const tx = await connectSigner(identity);
await ensureKeys(tx, identity);

const recorder = await createFlightRecorder({
  identity,
  tx,
  vault: vaultClient("https://blackbox-qorechain.netlify.app"),
  auditors: ["qor1zn8tlyt0wwdhl9u7f56e2lwd89vzh72etn9r69"],
});

const payment = await tx.bankSend(vendor, [{ denom: "uqor", amount: "250000" }]);

await recorder.record({
  intent: "Pay the December hosting invoice",
  reasoning: "Balance is 10.3 QOR. Paying keeps the 5 QOR reserve.",
  inputs: { balanceUqor: "10324357", reserveUqor: "5000000" },
  action: { type: "transfer", summary: "Paid 0.25 QOR", txHash: payment.transactionHash },
});`} />
      </>
    ),
  },
  {
    id: "auditor-keyring",
    group: "Guides",
    title: "Set up an auditor",
    body: (
      <>
        <P>
          Open <Link to="/console/keyring" className="text-mint hover:underline">Keyring</Link> in the console. Create a phrase, fund it with 3 QOR from QoreX, then press
          Register keys. This registers your ML-DSA-87 key with a proof of possession, publishes your ML-KEM-1024 key and signs your recipient card.
        </P>
        <P>Give your qor1 address to the agent's operator. They add it to the agent's auditor list, and every later record is sealed to you.</P>
      </>
    ),
  },
  {
    id: "verify-trail",
    group: "Guides",
    title: "Verify a trail in code",
    body: (
      <Code title="verify.ts" language="ts" code={`import { deriveIdentity, listAnchors, verifyTrail, vaultClient } from "@blackbox/recorder";

const vault = vaultClient("https://blackbox-qorechain.netlify.app");
const report = await verifyTrail({
  agent,
  chainId: "qorechain-diana",
  anchors: await listAnchors(agent),
  keys: deriveIdentity(auditorPhrase).sealKeys,
  loadEnvelope: (hash) => vault.getEnvelope(hash),
});

console.log(report.intact, report.verified, report.entries.length);`} />
    ),
  },
  {
    id: "api",
    group: "Reference",
    title: "Library API",
    body: (
      <Table
        head={["Function", "Description"]}
        rows={[
          [<C key="1">createFlightRecorder(opts)</C>, "Returns a recorder bound to an agent, its signer, a vault and auditors."],
          [<C key="2">recorder.record(input)</C>, "Seals, stores and anchors one decision. Resolves with the record, envelope hash and anchor tx."],
          [<C key="3">verifyTrail(args)</C>, "Checks every anchor and returns entries with a status each, plus intact and verified counts."],
          [<C key="4">listAnchors(agent)</C>, "Reads an agent's anchors from the chain over REST. No SDK needed."],
          [<C key="5">deriveIdentity(phrase)</C>, "Address, classical key, ML-DSA-87 key and seal keys from one phrase."],
          [<C key="6">ensureKeys(tx, identity)</C>, "Registers the ML-DSA-87 key with proof of possession and the ML-KEM-1024 key."],
          [<C key="7">issueRecipientCard(identity)</C>, "Signs a recipient card that binds the KEM key to the account."],
          [<C key="8">vaultClient(url)</C>, "Client for the sealed store."],
        ]}
      />
    ),
  },
  {
    id: "store-api",
    group: "Reference",
    title: "Store HTTP API",
    body: (
      <>
        <Table
          head={["Route", "Behaviour"]}
          rows={[
            [<C key="1">PUT /api/envelopes/:sha256</C>, "Stores an envelope only if its SHA-256 matches. Never overwrites. 256 KB limit."],
            [<C key="2">GET /api/envelopes/:sha256</C>, "Returns the envelope text. Public, cacheable forever."],
            [<C key="3">PUT /api/cards/:address</C>, "Stores a recipient card after checking it against the keys on chain."],
            [<C key="4">GET /api/cards/:address</C>, "Returns the card."],
          ]}
        />
        <Code title="Fetch an envelope" language="bash" code={`curl https://blackbox-qorechain.netlify.app/api/envelopes/c988d200bb5fd7bb05a1e00bab6220a653b289a15dfc59c66c9d8870a7aec189`} />
      </>
    ),
  },
  {
    id: "security",
    group: "Reference",
    title: "Security model",
    body: (
      <>
        <P>The store is untrusted. It only holds ciphertext, can't change a record without detection, and can't forge an auditor card.</P>
        <P>A leaked classical key can't anchor anything, because QoreChain requires the ML-DSA-87 signature too. Records harvested today stay sealed after Q-Day.</P>
        <P>
          Blackbox proves what an agent recorded and when. It doesn't prove the reasoning is true, so each record links to the transaction it describes. Read the full{" "}
          <a href="https://github.com/Signor1/blackbox/blob/main/docs/THREAT_MODEL.md" className="text-mint hover:underline">
            threat model
          </a>
          .
        </P>
      </>
    ),
  },
];
