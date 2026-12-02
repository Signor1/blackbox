import type { EntryStatus } from "@blackbox/recorder";

export type Tone = "ok" | "neutral" | "bad";

export const STATUS_META: Record<EntryStatus, { label: string; tone: Tone; meaning: string }> = {
  verified: { label: "Verified", tone: "ok", meaning: "Matches its on-chain anchor, links to the record before it, decrypted with your key." },
  sealed: { label: "Sealed", tone: "neutral", meaning: "Matches its anchor. Your keyring is not a recipient, so the contents stay sealed." },
  missing: { label: "Missing", tone: "bad", meaning: "Anchored on chain, but the sealed record is gone from the store." },
  tampered: { label: "Tampered", tone: "bad", meaning: "The stored record no longer matches the hash anchored on chain." },
  broken_link: { label: "Broken link", tone: "bad", meaning: "The record does not point at the record anchored before it." },
  gap: { label: "Gap", tone: "bad", meaning: "A sequence number was skipped: a decision is missing from the trail." },
  duplicate: { label: "Duplicate", tone: "bad", meaning: "The same sequence number was anchored twice." },
  invalid: { label: "Invalid", tone: "bad", meaning: "The record names a different agent or sequence than its anchor." },
};
