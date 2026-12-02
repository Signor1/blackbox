import { deriveSealKeys, type SealKeyPair } from "@qorechain/qoreseal";

import { PUBLIC_DEMO_PHRASE } from "./config";

let cached: SealKeyPair | null = null;

export const demoSealKeys = (): SealKeyPair => (cached ??= deriveSealKeys({ mnemonic: PUBLIC_DEMO_PHRASE }));
