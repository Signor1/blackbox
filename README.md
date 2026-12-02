# Blackbox

**A post-quantum flight recorder for AI agents on QoreChain.**

AI agents now move money on their own. When one pays, rebalances or holds back, someone (an auditor, a compliance officer, a regulator) needs to know *why*, and needs to be sure the answer was not rewritten afterwards. Today that evidence lives in logs on the operator's own servers, which can be edited, and the agent's reasoning is a trade secret that cannot be published.

Blackbox keeps the reasoning private and the history public:

- Every decision is **sealed with ML-KEM-1024** (QoreSeal) to the auditors' encryption keys from QoreChain's on-chain key registry, after each auditor's recipient card has been checked against their ML-DSA-87 key.
- The SHA-256 of each sealed record is **anchored on chain in a hybrid secp256k1 + ML-DSA-87 transaction**, and every record names the one before it, so the trail is a hash chain.
- The **auditor console** rebuilds the trail from the chain, decrypts it in the browser and flags any record that was edited, deleted, reordered, duplicated or skipped.

Records harvested today stay unreadable after Q-Day, and no classical key alone can forge or rewrite the trail.

Category: **Encrypted Apps** · Live app: **https://blackbox-qorechain.netlify.app** · Demo video: **https://youtu.be/lt-sur6XoGc**

![The Blackbox console reading the demo agent's trail on testnet](docs/console.png)

**Try it in 30 seconds:** open the live app. The window under the headline reads the demo agent's real trail from `qorechain-diana` and decrypts it in your browser with the public demo auditor key. Press **Rewrite a record** to flip one byte of a stored record and watch the console catch it. **Audit the demo agent** opens the same trail in the full console, where you can filter, step through the hash chain and export a JSON audit report.

## Testnet addresses (qorechain-diana)

| Role | Address |
| --- | --- |
| Demo treasury agent (records and anchors decisions) | `qor1f5vrtzd2ggzyuz88x2y2gqek0pr5cp3g4qlqfx` |
| Compliance auditor (KEM key registered, recipient card published) | `qor1zn8tlyt0wwdhl9u7f56e2lwd89vzh72etn9r69` |
| Public demo auditor (key = the published BIP-39 test phrase, so anyone can open what is sealed to it) | `qor19rl4cm2hmr8afy4kldpxz3fka4jguq0agt672h` |
| Team QoreX wallet (funded the agent, receives the agent's invoice payments) | `qor1y5mfkswhfm9xpvt53kn2qmykr4nv52wkt9cf44` |

## How it works

```
 agent (Node, SDK keys)                      Netlify (store, no keys)            QoreChain testnet
 ──────────────────────                      ────────────────────────            ─────────────────
 decide + act ── hybrid MsgSend ──────────────────────────────────────────────▶  payment tx
 record = {intent, reasoning, inputs, action.txHash, seq, prev}
 seal(record) to [agent, auditors]  ── PUT /api/envelopes/<sha256> ──▶ blob (ciphertext only)
 anchor ── hybrid MsgSend to self, memo "bbx1:<seq>:<sha256>" ────────────────▶  anchor tx

 auditor console (browser)
 list anchors (REST tx search) ◀───────────────────────────────────────────────  anchors
 GET envelope by hash ◀─────────────────────────────── blob
 check sha256 == anchor, seq continuity, prev link, decrypt with ML-KEM-1024 key
```

Statuses the verifier gives each record: `verified`, `sealed` (intact, but this keyring is not a recipient), `missing`, `tampered`, `broken_link`, `gap`, `duplicate`, `invalid`. The trail is *intact* only when none of the last six appear.

The auditor flow in the console:

1. **Create a keyring** in the browser: one 24-word phrase yields the `qor1` account, its canonical ML-DSA-87 key and an ML-KEM-1024 + X25519 key pair.
2. **Fund it from QoreX**: a `MsgSend` signed by QoreX through `window.qorex.native.signAndBroadcast` (hybrid ML-DSA-87).
3. **Register keys**: ML-DSA-87 with proof of possession (`ensurePqcRegistered`), `MsgRegisterKEMKey` for ML-KEM-1024, and a recipient card signed with both keys. The Netlify function only accepts a card that `resolveRecipient` verifies against the keys on chain.
4. **Open a trail**: paste an agent address and read every decision you were sealed to.

## Features

- **Live, decrypting landing page.** The hero is the product: it lists the agent's anchors from the chain, fetches the sealed records and opens them in the browser.
- **Auditor console.** Trail view with integrity summary, status filters (verified, sealed, problems), action column, record detail with the chain of custody, previous and next navigation, shareable deep links (`/console?agent=…&seq=…`) and a one-click tamper simulation.
- **Audit report export.** The verified trail as a JSON evidence file (`blackbox-audit-report` v1) with every record, status, envelope hash and anchor transaction.
- **Auditor keyring.** Create or import a phrase, fund it from QoreX (hybrid `MsgSend` through `window.qorex.native.signAndBroadcast`), register ML-DSA-87 and ML-KEM-1024 keys and publish a recipient card, with live on-chain status.
- **Docs** at `/docs`: quickstart, concepts (records, sealing, anchors, verification), guides, library and HTTP API reference and the security model, with syntax-highlighted examples.
- **Recipient-scoped access, visible on chain.** Decisions 0–2 of the demo trail were sealed before the public demo auditor existed, so the console shows them as sealed for that key while still verifying their place in the hash chain.

## Business model and market fit

**Who pays.** Companies that let AI agents move money: treasury and DAO agents, trading and DCA agents, payment agents, and regulated firms. They need a record of what the agent did and why that an auditor can trust, and they can't publish the reasoning.

**Why now.** Agents already sign transactions. Regulators already ask for logs: the EU AI Act requires automatic, tamper-resistant record-keeping for high-risk AI systems (Article 12). Plain logs on the operator's server don't meet that bar, and anything encrypted today with classical keys can be read after Q-Day.

**Pricing** (also on the landing page):

| Plan | Price | For |
| --- | --- | --- |
| Open source | Free | Builders and testnet agents. Run your own store, pay only QoreChain fees. |
| Team | $49 per agent per month | Hosted store replicated in two regions, unlimited auditor seats, alerts when a trail breaks, signed reports kept seven years. |
| Regulated | Custom | Store in your own cloud, read keys and a portal for your regulator, EU AI Act mapping, SIEM export, SLA. |

Pricing is per agent, never per record, so recording every decision is never a cost decision.

**Why it matters for QoreChain.** Every recorded decision is a hybrid-signed QoreChain transaction, and every auditor registers ML-DSA-87 and ML-KEM-1024 keys on chain. Blackbox turns AI agent activity into steady, organic use of the chain's post-quantum features: 1,000 agents at 100 decisions a day would be 100,000 post-quantum transactions a day.

## Repository

```
packages/recorder   the core: record schema, canonical JSON, seal/open, memo codec, trail verifier,
                    chain helpers (hybrid signing, key registration, anchors) and createFlightRecorder()
apps/web            the console and landing page, generated with create-qorechain-dapp (fullstack-web),
                    plus the Netlify functions for the sealed store (netlify/functions, server/)
apps/agent          a demo treasury agent CLI that pays invoices and records why
docs/               threat model
```

Adding Blackbox to an agent is one object and one call:

```ts
import { createFlightRecorder } from "@blackbox/recorder/agent";
import { connectSigner } from "@blackbox/recorder/chain";
import { deriveIdentity, vaultClient } from "@blackbox/recorder";

const identity = deriveIdentity(process.env.AGENT_MNEMONIC!);
const recorder = await createFlightRecorder({
  identity,
  tx: await connectSigner(identity),
  vault: vaultClient("https://blackbox-qorechain.netlify.app"),
  auditors: ["qor1zn8tlyt0wwdhl9u7f56e2lwd89vzh72etn9r69"],
});

await recorder.record({
  intent: "Pay the hosting invoice of 0.25 QOR",
  reasoning: "Balance is 14.6 QOR; paying keeps the 5 QOR reserve.",
  inputs: { balanceUqor: "14600000" },
  action: { type: "transfer", summary: "Paid 0.25 QOR", txHash },
});
```

## Run it

Requirements: Node 20+ (22 recommended), pnpm 10.

```bash
pnpm install
pnpm --filter @blackbox/recorder build

# console + functions locally (Netlify CLI)
cd apps/web && cp .env.example .env && netlify dev     # http://localhost:8888

# the demo agent (in another shell)
cd apps/agent
export AGENT_MNEMONIC="<24 words of a funded testnet account>"
export VAULT_URL=http://localhost:8888 PAYEE=<qor1 payee> AUDITORS=<qor1 auditor,...>
pnpm agent address          # fund this address from QoreX or the faucet
pnpm agent setup            # registers ML-DSA-87 + ML-KEM-1024 keys, publishes the agent's card
pnpm agent run              # settles an invoice queue: pays or holds, seals, stores and anchors each decision
AGENT_MNEMONIC="<auditor phrase>" pnpm agent verify <agent qor1>   # CLI audit of a trail
```

## Tests

```bash
pnpm test                                   # unit tests: recorder core, trail verifier, REST reader, store handlers
cd apps/web && pnpm exec playwright test    # end-to-end in Chrome, desktop and phone, with @qorechain/qorex-wallet-mock
```

- `packages/recorder`: 30 tests. Envelope round trip for every recipient, refusal for outsiders, binding to sequence and chain id (AAD), memo codec limits, the address matching the SDK's derivation, recipient cards verifying, and every tamper case of the verifier (edit, delete, gap, duplicate, forged link, store outage).
- `apps/web/server`: 11 tests. Content-addressed store refuses envelopes under the wrong hash, never overwrites, size caps, card verification.
- `apps/web/e2e`: 10 Playwright runs. Landing, sealed trail without keys, decrypted trail with an auditor keyring, tamper detection, keyring creation and a QoreX `signAndBroadcast` MsgSend through the official wallet mock.
- Live testnet run: an agent paid two invoices, sealed and anchored both decisions, and the auditor CLI reported `Trail intact: 2/2 verified`. Each anchor carries `/qorechain.pqc.v1.PQCHybridSignature` and the `pqc_hybrid_verify status=verified` event.

## Security

See [docs/THREAT_MODEL.md](docs/THREAT_MODEL.md). In short: the store is untrusted (content-addressed, ciphertext only), anchors are hybrid-signed so a leaked ECDSA key cannot write to the trail, and the envelope binds chain id, purpose, agent and sequence so a record cannot be replayed elsewhere in the trail.

## Built with (credits)

- [create-qorechain-dapp](https://www.npmjs.com/package/create-qorechain-dapp) `fullstack-web` template: `npx create-qorechain-dapp web --template fullstack-web --network testnet` generated `apps/web`.
- [@qorechain/sdk](https://github.com/qorechain/qorechain-sdk): hybrid transactions, `ensurePqcRegistered`, `msg.pqc.registerKemKey`, `qorechainRegistry`.
- [@qorechain/qoreseal](https://github.com/qorechain/qoreseal): ML-KEM-1024 + X25519 envelopes, recipient cards, on-chain recipient resolution.
- [@qorechain/qoresign](https://github.com/qorechain/qoresign): canonical ML-DSA-87 keys and hybrid message signatures.
- [@qorechain/qorex-types](https://www.npmjs.com/package/@qorechain/qorex-types) and [@qorechain/qorex-wallet-mock](https://www.npmjs.com/package/@qorechain/qorex-wallet-mock): QoreX integration and its test double.
- Open source: React, React Router, Vite, Tailwind CSS, Motion, Lucide, Zod, @noble/hashes, Netlify Blobs and Functions, Vitest, Playwright, tsup, tsx.

## Licence

Apache-2.0. See [LICENSE](LICENSE).
