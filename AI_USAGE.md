# AI usage

Blackbox was built with an AI coding agent (Claude Code, model Claude Opus 5.5) working as a pair programmer under the direction of a human engineer. This file records what the agent did, what the human did and how the work was checked.

## Workflow

1. **Research.** The agent was given the hackathon rules, the prize categories and the QoreChain docs. Sub-agents ran in parallel:
   - one read docs.qorechain.io, the kit READMEs and the build.qorechain.io project list (382 projects, counted by category) and checked CORS on the public endpoints;
   - one looked through about 75 of the human's earlier frontend projects to reuse their stack and design taste.
2. **Idea selection, data first.** The agent compared categories by prize per entry and by how crowded they were, searched the project list for overlap (travel rule, ZK-KYC and agent spending limits were taken) and proposed an accountability layer for AI agents in Encrypted Apps. The human approved the plan before any code was written.
3. **Types before code.** Before writing integration code, the agent read the shipped `.d.ts` files of `@qorechain/sdk`, `qoreseal`, `qoresign`, `qorex-types` and `qorex-wallet-mock` instead of guessing APIs.
4. **Tested core, then live checks.** The recorder core was written together with its unit tests, then run on testnet: key registration, a hybrid transfer (its `pqc_hybrid_verify status=verified` event was checked), sealing, anchoring and a command-line check of the trail.
5. **First UI pass in a real browser.** The agent built the console with the human's brand colors and drove it in Chrome through Playwright, reading screenshots and fixing what it saw (overflowing addresses, a misleading "Genesis record" label).
6. **A security boundary held by the tooling.** When the agent tried to put a real auditor key into the frontend so visitors could decrypt the demo, its permission system blocked the change. It switched to a public demo auditor derived from the published BIP-39 test phrase, registered that auditor on chain and sealed new records to it. The human approved the change before it was deployed.
7. **Second product pass.** The human chose a landing page template ("Compute", made with v0.app) and asked to keep its animations. The agent ported it from Next.js to Vite, recolored it and its media to the brand palette, replaced every number in it with live chain data or real sizes, and wrote the docs site, the pricing and the business model. Each page was checked with Playwright screenshots at desktop and phone widths.
8. **Demo video.** The agent wrote the script and built the slides as an HTML timeline, rendered frame by frame with Playwright and joined with ffmpeg. The human recorded the screen and read the script. The agent transcribed the narration with whisper.cpp to find each block, cut a failed first attempt and a repeated phrase, shortened long pauses and fitted each screen clip to its narration, keeping the video under 3 minutes.
9. **Final review.** Before the deadline the agent checked the repository against the published rules, removed comments left over from the template, deleted unused code, turned on unused-code checks in every `tsconfig.json`, and corrected the README's credits and numbers.

## What the AI generated

- The `packages/recorder` library, the Netlify functions, the demo agent CLI, the console, the docs site and the port of the landing page template.
- Unit tests (Vitest) and the Playwright end-to-end suite.
- The README, the threat model, this file and the video script and slides.

## What the human did

- Chose the hackathon and the constraints: keep it simple, a modular architecture, few comments, Netlify, a polished UI and the brand palette (Midnight, Frost, Mint).
- Approved the idea and the architecture before the build, and the public demo key before it was deployed.
- Picked the landing page template.
- Did everything that needs a person: registration, the QoreX wallet, funding the demo agent, Netlify login, the project form, and recording the screen and the narration for the video.
- Reviewed the result and asked for each step to be verified before moving on.

## Bugs the process caught

- The KEM and PQC REST routes return HTTP 200 with `found: false`. The first version read `res.ok`, the live run failed when resolving keys, and the check was fixed and covered by a test.
- Netlify's local runtime could not load raw TypeScript from a workspace package, so the recorder became a built package (tsup, ESM and `.d.ts`).
- The card verification function bundled the whole SDK. The parts that don't need it (network constants, recipient resolution, anchor listing over REST) moved to their own module, which also cut the landing page from 818 KB to 234 KB gzipped.
- Netlify's production functions could not resolve `@netlify/blobs` through pnpm's links, so the functions are now bundled with esbuild before deploy.
- The explorer URL format and a local DNS problem were found by testing, not assumed.
