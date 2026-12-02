# Blackbox

**A post-quantum flight recorder for AI agents on QoreChain.**

![Blackbox](docs/cover.png)

Live app: **https://blackbox-qorechain.netlify.app** · Demo video: **https://youtu.be/lt-sur6XoGc** · Docs: **https://blackbox-qorechain.netlify.app/docs**

AI agents now move money on their own. When one pays, rebalances or holds back, someone (an auditor, a compliance officer, a regulator) needs to know *why*, and needs to be sure the answer was not rewritten afterwards. Today that evidence lives in logs on the operator's own servers, which anyone with access can edit. The agent's reasoning is often a trade secret, so it can't be published either.

Blackbox keeps the reasoning private and the history public:

- Every decision is **sealed with ML-KEM-1024** (QoreSeal) to the encryption keys of the auditors the operator chooses. Each auditor's key comes from QoreChain's on-chain key registry and is checked against their ML-DSA-87 key first.
- The SHA-256 of each sealed record is **anchored on chain in a hybrid secp256k1 + ML-DSA-87 transaction**. Every record names the one before it, so the trail is a hash chain.
- The **auditor console** rebuilds the trail from the chain, decrypts it in the browser and flags any record that was edited, deleted, reordered, duplicated or skipped.

Records stored today stay unreadable after Q-Day, and a classical key alone can't forge or rewrite the trail.

**Try it in 30 seconds.** Open the live app. The window under the headline reads the demo agent's real trail from `qorechain-diana` and decrypts it in your browser with the public demo auditor key. Press **Rewrite a record** to change one byte of a stored record and watch the console catch it. **See a live trail** opens the same trail in the full console, where you can filter, step through the hash chain and export a JSON audit report.

## Submission at a glance

| | |
| --- | --- |
| Category | Encrypted Apps |
| Live app | https://blackbox-qorechain.netlify.app |
| Video (2:57) | https://youtu.be/lt-sur6XoGc |
| Network | QoreChain testnet, `qorechain-diana` |
| QoreChain kits | `@qorechain/sdk`, `@qorechain/qoreseal`, `@qorechain/qoresign`, `@qorechain/qorex-types`, `@qorechain/qorex-wallet-mock`, `create-qorechain-dapp` |
| Licence | Apache-2.0 ([LICENSE](LICENSE)) |
| Threat model | [docs/THREAT_MODEL.md](docs/THREAT_MODEL.md) |
| How AI was used | [AI_USAGE.md](AI_USAGE.md) |

## Testnet addresses (qorechain-diana)

| Role | Address |
| --- | --- |
| Demo treasury agent: records and anchors its decisions | `qor1f5vrtzd2ggzyuz88x2y2gqek0pr5cp3g4qlqfx` |
| Compliance auditor: ML-DSA-87 and ML-KEM-1024 keys registered, recipient card published | `qor1zn8tlyt0wwdhl9u7f56e2lwd89vzh72etn9r69` |
| Public demo auditor: its key is the published BIP-39 test phrase, so anyone can open what is sealed to it | `qor19rl4cm2hmr8afy4kldpxz3fka4jguq0agt672h` |
| Team QoreX wallet: funded the agent and receives its invoice payments | `qor1y5mfkswhfm9xpvt53kn2qmykr4nv52wkt9cf44` |

The demo agent has anchored 6 decisions. Checked with the compliance auditor's key: `Trail intact: 6/6 verified`.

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

The verifier gives each record one status: `verified`, `sealed` (intact, but this keyring is not a recipient), `missing`, `tampered`, `broken_link`, `gap`, `duplicate` or `invalid`. A trail is *intact* only when none of the last six appear.

How an auditor joins, in the console:

1. **Create a keyring** in the browser. One 24-word phrase gives the `qor1` account, its ML-DSA-87 key and an ML-KEM-1024 + X25519 key pair.
2. **Fund it from QoreX.** A `MsgSend` signed by QoreX through `window.qorex.native.signAndBroadcast` (hybrid ML-DSA-87).
3. **Register keys.** ML-DSA-87 with proof of possession (`ensurePqcRegistered`), `MsgRegisterKEMKey` for ML-KEM-1024, and a recipient card signed with both keys. The store only accepts a card that `resolveRecipient` verifies against the keys on chain.
4. **Open a trail.** Paste an agent address and read every decision you were sealed to.

## Features

- **A landing page that runs the product.** The window under the headline lists the agent's anchors from the chain, fetches the sealed records and opens them in the browser.
- **Auditor console.** Integrity summary, status filters (verified, sealed, problems), record detail with the chain of custody, previous and next buttons, shareable links (`/console?agent=…&seq=…`) and a tamper simulation.
- **Audit report export.** The checked trail as a JSON file (`blackbox-audit-report` v1) with every record, status, envelope hash and anchor transaction.
- **Auditor keyring.** Create or import a phrase, fund it from QoreX, register ML-DSA-87 and ML-KEM-1024 keys and publish a recipient card, with live on-chain status.
- **Docs** at `/docs`: quickstart, concepts (records, sealing, anchors, verification), guides, the library and HTTP API reference and the security model, with highlighted code examples.
- **Access per recipient, visible on chain.** Decisions 0 to 2 of the demo trail were sealed before the public demo auditor existed, so the console shows them as sealed for that key while still checking their place in the hash chain.

## Business model and market fit

**Who pays.** Companies that let AI agents move money: treasury and DAO agents, trading and DCA agents, payment agents and regulated firms. They need a record of what the agent did, and why, that an auditor can trust, and they can't publish the reasoning.

**Why now.** Agents already sign transactions, and regulators already ask for logs. The EU AI Act requires automatic, tamper-resistant record-keeping for high-risk AI systems (Article 12). Plain logs on the operator's server don't meet that bar, and anything encrypted today with classical keys can be read after Q-Day.

**Pricing** (also on the landing page):

| Plan | Price | For |
| --- | --- | --- |
| Open source | Free | Builders and testnet agents. Run your own store and pay only QoreChain fees. |
| Team | $49 per agent per month | Hosted store in two regions, unlimited auditor seats, alerts when a trail breaks, signed reports kept for seven years. |
| Regulated | Custom | Store in your own cloud, read keys and a portal for your regulator, EU AI Act mapping, SIEM export, SLA. |

Pricing is per agent, never per record, so recording every decision never costs extra.

**Why it matters for QoreChain.** Every recorded decision is a hybrid-signed QoreChain transaction, and every auditor registers ML-DSA-87 and ML-KEM-1024 keys on chain. 1,000 agents making 100 decisions a day would send 100,000 post-quantum transactions a day.

## Repository

```
packages/recorder   the core: record schema, canonical JSON, seal and open, memo codec, trail verifier,
                    chain helpers (hybrid signing, key registration, anchors) and createFlightRecorder()
apps/web            the landing page, console and docs, generated with create-qorechain-dapp (fullstack-web),
                    plus the Netlify functions for the sealed store (netlify/functions, server/)
apps/agent          a demo treasury agent CLI that pays invoices and records why
docs/               threat model, cover image and screenshot
```

Adding Blackbox to an agent takes one object and one call:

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

Requirements: Node 20 or newer (22 recommended) and pnpm 10.

```bash
pnpm install
pnpm --filter @blackbox/recorder build

# console and functions locally (Netlify CLI)
cd apps/web && cp .env.example .env && netlify dev     # http://localhost:8888

# the demo agent, in another shell
cd apps/agent
export AGENT_MNEMONIC="<24 words of a funded testnet account>"
export VAULT_URL=http://localhost:8888 PAYEE=<qor1 payee> AUDITORS=<qor1 auditor,...>
pnpm agent address          # fund this address from QoreX or the faucet
pnpm agent setup            # registers ML-DSA-87 and ML-KEM-1024 keys, publishes the agent's card
pnpm agent run              # settles an invoice queue: pays or holds, then seals, stores and anchors each decision
AGENT_MNEMONIC="<auditor phrase>" pnpm agent verify <agent qor1>   # checks a trail from the command line
```

## Tests

```bash
pnpm test                                   # unit tests: recorder core, trail verifier, REST reader, store handlers
cd apps/web && pnpm exec playwright test    # end to end in Chrome, desktop and phone, with @qorechain/qorex-wallet-mock
```

- `packages/recorder`, 30 tests: envelope round trip for every recipient, refusal for outsiders, binding to sequence and chain id (AAD), memo limits, the address matching the SDK's derivation, recipient cards, and every tamper case of the verifier (edit, delete, gap, duplicate, forged link, store outage).
- `apps/web/server`, 11 tests: the store refuses envelopes under the wrong hash, never overwrites, caps sizes and verifies cards.
- `apps/web/e2e`, 12 Playwright runs (6 tests, desktop and phone): landing page, a sealed trail without keys, a decrypted trail with an auditor keyring, tamper detection, keyring creation and a QoreX `signAndBroadcast` MsgSend through the official wallet mock.
- Live on testnet: every anchor carries `/qorechain.pqc.v1.PQCHybridSignature` and the `pqc_hybrid_verify status=verified` event, and the auditor CLI reports `Trail intact: 6/6 verified` for the demo agent.

## Security

See [docs/THREAT_MODEL.md](docs/THREAT_MODEL.md). In short: the store is untrusted (content-addressed, ciphertext only), anchors are hybrid-signed so a leaked ECDSA key can't write to the trail, and each envelope is bound to the chain id, purpose, agent and sequence so a record can't be moved elsewhere in the trail.

## Credits

QoreChain kits:

- [create-qorechain-dapp](https://www.npmjs.com/package/create-qorechain-dapp), `fullstack-web` template: `npx create-qorechain-dapp web --template fullstack-web --network testnet` generated `apps/web`.
- [@qorechain/sdk](https://github.com/qorechain/qorechain-sdk): hybrid transactions, `ensurePqcRegistered`, `msg.pqc.registerKemKey`, `qorechainRegistry`.
- [@qorechain/qoreseal](https://github.com/qorechain/qoreseal): ML-KEM-1024 + X25519 envelopes, recipient cards, on-chain recipient resolution.
- [@qorechain/qoresign](https://github.com/qorechain/qoresign): ML-DSA-87 keys and hybrid message signatures.
- [@qorechain/qorex-types](https://www.npmjs.com/package/@qorechain/qorex-types) and [@qorechain/qorex-wallet-mock](https://www.npmjs.com/package/@qorechain/qorex-wallet-mock): the QoreX integration and its test double.

Design:

- The landing page sections, their animations, images and hero video come from **"Compute: AI Agents for Distributed Computing"**, a landing page template made with [v0.app](https://v0.app). We ported it from Next.js to Vite, recolored it and its media to the Blackbox palette and replaced its content with Blackbox's own copy and live chain data (`apps/web/src/features/site/sections`).
- Fonts: [Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans), [Instrument Serif](https://fonts.google.com/specimen/Instrument+Serif) and [JetBrains Mono](https://www.jetbrains.com/lp/mono/), served by Google Fonts.
- Icons: [Lucide](https://lucide.dev).

Open source libraries: React, React Router, Vite, Tailwind CSS, Motion, Sonner, prism-react-renderer, Zod, @noble/hashes, Netlify Blobs and Functions, esbuild, tsup, tsx, Vitest and Playwright.

## Licence

Apache-2.0. See [LICENSE](LICENSE).
