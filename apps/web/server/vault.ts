import { envelopeHash, HASH_PATTERN, parseEnvelopeText } from "@blackbox/recorder";
import type { RecipientCard } from "@qorechain/qoreseal";

export interface KeyValueStore {
  get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>;
}

export type CardVerifier = (card: RecipientCard) => Promise<void>;

export const MAX_ENVELOPE_CHARS = 256 * 1024;
const MAX_CARD_CHARS = 16 * 1024;
const ADDRESS_PATTERN = /^qor1[02-9ac-hj-np-z]{38,58}$/;

const PUBLIC_READ = { "access-control-allow-origin": "*" };

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...PUBLIC_READ } });
const text = (body: string) =>
  new Response(body, { status: 200, headers: { "content-type": "text/plain", "cache-control": "public, max-age=31536000, immutable", ...PUBLIC_READ } });
const fail = (status: number, message: string) => json(status, { error: message });

export async function handleEnvelope(req: Request, hash: string, store: KeyValueStore): Promise<Response> {
  if (!HASH_PATTERN.test(hash)) return fail(400, "The hash must be 64 lowercase hex characters");

  if (req.method === "GET") {
    const stored = await store.get(hash);
    return stored ? text(stored) : fail(404, "No record with this hash");
  }
  if (req.method !== "PUT") return fail(405, "Use GET or PUT");

  const body = await req.text();
  if (body.length > MAX_ENVELOPE_CHARS) return fail(413, "The sealed record is too large");
  let bytes: Uint8Array;
  try {
    bytes = parseEnvelopeText(body);
  } catch {
    return fail(400, "The body is not a QoreSeal envelope");
  }
  if (envelopeHash(bytes) !== hash) return fail(422, "The envelope does not match its hash");

  if (!(await store.get(hash))) await store.set(hash, body.trim());
  return json(201, { hash });
}

export async function handleCard(req: Request, address: string, store: KeyValueStore, verify: CardVerifier): Promise<Response> {
  if (!ADDRESS_PATTERN.test(address)) return fail(400, "Not a qor1 address");

  if (req.method === "GET") {
    const stored = await store.get(address);
    return stored ? new Response(stored, { headers: { "content-type": "application/json", ...PUBLIC_READ } }) : fail(404, "No recipient card for this address");
  }
  if (req.method !== "PUT") return fail(405, "Use GET or PUT");

  const body = await req.text();
  if (body.length > MAX_CARD_CHARS) return fail(413, "The card is too large");
  let card: RecipientCard;
  try {
    card = JSON.parse(body) as RecipientCard;
  } catch {
    return fail(400, "The body is not JSON");
  }
  if (card?.address !== address) return fail(422, "The card belongs to another address");
  try {
    await verify(card);
  } catch (err) {
    return fail(422, `The card does not match the keys on chain: ${err instanceof Error ? err.message : "invalid"}`);
  }
  await store.set(address, JSON.stringify(card));
  return json(201, { address });
}
