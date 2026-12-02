import { z } from "zod";

export const HASH_PATTERN = /^[0-9a-f]{64}$/;
const hash = z.string().regex(HASH_PATTERN);
const qorAddress = z.string().regex(/^qor1[02-9ac-hj-np-z]{38,58}$/);

export const ActionSchema = z.object({
  type: z.enum(["transfer", "contract_call", "hold", "other"]),
  summary: z.string().min(1).max(500),
  txHash: z.string().regex(/^(0x)?[0-9A-Fa-f]{64}$/).optional(),
});

export const DecisionRecordSchema = z.object({
  v: z.literal(1),
  agent: qorAddress,
  seq: z.number().int().nonnegative(),
  prev: hash.nullable(),
  at: z.string().datetime(),
  intent: z.string().min(1).max(500),
  reasoning: z.string().min(1).max(20_000),
  inputs: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
  action: ActionSchema,
  model: z.string().max(100).optional(),
});

export type DecisionRecord = z.infer<typeof DecisionRecordSchema>;
export type DecisionAction = z.infer<typeof ActionSchema>;

export type DecisionInput = Omit<DecisionRecord, "v" | "agent" | "seq" | "prev" | "at"> & { at?: string };

export function buildRecord(
  input: DecisionInput,
  context: { agent: string; seq: number; prev: string | null },
): DecisionRecord {
  return DecisionRecordSchema.parse({
    v: 1,
    ...input,
    ...context,
    at: input.at ?? new Date().toISOString(),
  });
}
