# AI usage

Blackbox was built in one day with an AI coding agent (Claude Code, model Claude Opus 5.5) as a pair programmer, under the direction of a human engineer. This file records what the agent did, what the human did, and how the work was checked.

## Workflow

1. **Research.** The agent was given the hackathon rules, prize categories and the QoreChain docs. Sub-agents ran in parallel:
   - one read docs.qorechain.io, the kit READMEs and the build.qorechain.io project list (382 projects, counted by category) and checked CORS on the public endpoints;
   - one surveyed about 75 of the human's earlier frontend projects to reuse their stack and design taste.
2. **Idea selection, data first.** The agent compared categories by prize per entry and crowding, grepped the project list for overlap (travel rule, ZK-KYC and agent spending limits were taken), and proposed an "AI accountability layer" in Encrypted Apps. The human approved the plan before any code was written.
3. **Types before code.** Before writing integration code, the agent read the shipped `.d.ts` files of `@qorechain/sdk`, `qoreseal`, `qoresign`, `qorex-types` and `qorex-wallet-mock` rather than guessing APIs.
4. **Test-first core, then live checks.** The recorder core was written with its unit tests, then exercised on testnet: key registration, a hybrid transfer (its `pqc_hybrid_verify status=verified` event was checked), sealing, anchoring and a CLI verification of the trail.
5. **UI with a design system and a real browser.** The agent dealt an app-screen direction with a design skill, mapped the human's brand palette (Midnight, Frost, Mint, Montserrat) onto it, built the console, and drove it in Chrome through Playwright MCP, reading screenshots and fixing what it saw (overflowing addresses, a misleading "Genesis record" label).

6. **Design research, then a second product pass.** The agent studied production references from a design archive (Novu, Diffusion Studio, Obsidian, Krea, Mage). The pattern it found: dev-infrastructure leaders lead with a large, real product window under a centred statement, then a bento grid of capabilities. It turned the hero into a live, decrypting trail and added filters, deep links, report export, an integrate page and a 404 page. Every change was checked with Playwright screenshots at 1440 and 390 px.
7. **A security boundary held by the tooling.** When the agent tried to put a real auditor key into the frontend so visitors could decrypt the demo, its permission system blocked the change. It switched to a public demo auditor derived from the published BIP-39 test phrase, registered that auditor on chain and sealed new records to it. The human approved the change before it was deployed.

## What the AI generated

- The `packages/recorder` library, the Netlify functions, the demo agent CLI, the React console and landing page.
- Unit tests (Vitest) and the Playwright end-to-end suite.
- README, threat model and this file.

## What the human did

- Chose the hackathon and the constraints: KISS, modular architecture, minimal comments, Netlify, Vengeance/Kokonut-style UI, and the brand palette from saved references.
- Approved the idea and the architecture before the build.
- Ran everything that needs a person: registration, the QoreX wallet, funding the demo agent from QoreX, Netlify login, the project form, recording the video.
- Reviewed the result and asked for each step to be verified before moving on.

## Bugs the process caught

- The KEM and PQC REST routes return HTTP 200 with `found: false`. The first version read `res.ok`, the live run failed in key resolution, and the check was fixed and covered by a test.
- Netlify's local runtime could not load raw TypeScript from a workspace package, so the recorder became a properly built package (tsup, ESM and `.d.ts`).
- The card-verification function bundled the whole SDK. The SDK-free parts (network constants, recipient resolution, anchor listing over REST) moved to their own module, which also cut the landing page from 818 KB to 234 KB gzipped.
- The explorer URL format and a local DNS resolver issue were found by probing, not assumed.
