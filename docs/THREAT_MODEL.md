# Threat model

Blackbox protects two properties of an agent's decision trail:

- **Confidentiality**: only the agent and its named auditors can read a record, now and after a quantum computer can break X25519 and ECDSA.
- **Integrity of history**: nobody, including the agent's operator, can later edit, remove, reorder or insert a record without the auditor console showing it.

## Assets and actors

| Actor | Can | Cannot |
| --- | --- | --- |
| Agent (SDK-held hybrid keys) | write new records, anchor them | rewrite an anchored record without detection |
| Operator of the store (Netlify) | read ciphertext, delete or withhold blobs | read a record, change one undetected (content addressing), forge an auditor card (verified against the chain) |
| Auditor (browser keyring) | decrypt records sealed to them, verify the whole trail | decrypt records sealed only to others |
| Passive observer of the chain | see that decision N happened at block H | read it |
| Attacker holding a leaked classical (ECDSA) key | nothing: every anchor and key registration needs the ML-DSA-87 signature too | write anchors, register keys |
| Harvest-now-decrypt-later attacker | store envelopes today | decrypt them later: the key encapsulation is ML-KEM-1024 (hybrid with X25519) |

## Mechanisms

1. **Sealing.** `seal()` from QoreSeal, hybrid mode (ML-KEM-1024 + X25519) with purpose `blackbox-record` and AAD `blackbox|v1|<agent>|<seq>`. A record cannot be opened under a different chain id, purpose, agent or sequence, so an operator cannot move a genuine record to another position.
2. **Recipient binding.** The agent seals to an auditor only after `resolveRecipient` verifies the auditor's recipient card against the ML-DSA-87 key and the ML-KEM-1024 key registered on chain. The store's card endpoint applies the same check before accepting a card.
3. **Anchoring.** Each record's envelope hash (SHA-256) and sequence go into the memo of a hybrid-signed `MsgSend` of 1 uqor from the agent to itself. The chain timestamps it and the hybrid signature proves the agent's post-quantum key authorised it.
4. **Hash chain.** Each record carries `prev`, the envelope hash of the record before it. With the anchored sequence numbers, this detects gaps, duplicates, reordering and forged insertions.
5. **Content-addressed store.** `PUT /api/envelopes/<hash>` only accepts an envelope whose SHA-256 is the key, and never overwrites. The client re-hashes everything it downloads.

## What the verifier reports

| Attack | Result |
| --- | --- |
| Edit a stored envelope | `tampered` (hash no longer matches the anchor) |
| Delete a stored envelope | `missing` |
| Skip anchoring a decision | `gap` |
| Anchor a sequence twice | `duplicate` |
| Insert a forged record with a valid anchor | `broken_link` (its `prev` does not match) |
| Move a record to another sequence | cannot be opened (AAD), shown as `sealed` for every auditor, plus a `broken_link` or `gap` around it |

## Out of scope and known limits

- **An agent that lies in its own reasoning.** Blackbox proves what the agent recorded and when, not that the reasoning is true. The record links to the action's transaction hash so the auditor can check the action itself on chain.
- **An agent that never records a decision.** Pair Blackbox with on-chain spending rules or a scoped EVM window so that actions outside the recorder are impossible or visible.
- **Withholding.** The store operator can refuse to serve a blob; the console shows it as `missing`. Mirroring envelopes to a second store removes the single point.
- **Browser-held auditor keys.** The keyring phrase lives in the browser's local storage. Production auditors should import it into a hardware-backed store; QoreX does not yet expose ML-KEM key registration to websites.
- **Envelope metadata.** Envelopes use recipient hints, so an observer with the auditors' public keys can tell which auditors a record was sealed to. Anonymous envelopes are a one-line change (`anonymous: true`) at the cost of trial decryption.
