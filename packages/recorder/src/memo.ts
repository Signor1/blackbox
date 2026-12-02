import { HASH_PATTERN } from "./record";

export const MEMO_PREFIX = "bbx1";

export interface AnchorMemo {
  seq: number;
  hash: string;
}

export const encodeMemo = ({ seq, hash }: AnchorMemo): string => {
  if (!Number.isInteger(seq) || seq < 0) throw new Error(`Invalid sequence ${seq}`);
  if (!HASH_PATTERN.test(hash)) throw new Error("Invalid envelope hash");
  return `${MEMO_PREFIX}:${seq}:${hash}`;
};

export function decodeMemo(memo: string): AnchorMemo | null {
  const match = /^bbx1:(0|[1-9]\d{0,9}):([0-9a-f]{64})$/.exec(memo);
  if (!match) return null;
  return { seq: Number(match[1]), hash: match[2]! };
}
