import { buildRecord, deriveIdentity, encodeMemo, issueRecipientCard, sealRecord, selfRecipient, type DecisionInput } from "@blackbox/recorder";
import { recipientOf } from "@qorechain/qoreseal";
import type { Page } from "@playwright/test";

const CHAIN_ID = "qorechain-diana";
export const REST = "https://api-testnet.qore.host";

export const agent = deriveIdentity("abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about");
export const auditorPhrase = "legal winner thank year wave sausage worth useful legal winner thank yellow";
export const auditor = deriveIdentity(auditorPhrase);

const decisions: DecisionInput[] = [
  {
    intent: "Pay the hosting invoice of 0.25 QOR",
    reasoning: "Balance is 14.6 QOR. Paying keeps the 5 QOR reserve, so the invoice is paid in full.",
    inputs: { balanceUqor: "14600000" },
    action: { type: "transfer", summary: "Paid 0.25 QOR", txHash: "A".repeat(64) },
  },
  {
    intent: "Pay the data feed invoice of 12 QOR",
    reasoning: "Paying would leave 2.35 QOR, below the 5 QOR reserve, so the payment is deferred.",
    inputs: { balanceUqor: "14350000" },
    action: { type: "hold", summary: "Deferred the invoice to protect the reserve" },
  },
];

export function buildTrail() {
  const envelopes = new Map<string, string>();
  const txs: unknown[] = [];
  let prev: string | null = null;
  decisions.forEach((input, seq) => {
    const record = buildRecord({ ...input, at: `2026-12-02T10:0${seq}:00.000Z` }, { agent: agent.address, seq, prev });
    const sealed = sealRecord({ record, recipients: [selfRecipient(agent), recipientOf(auditor.sealKeys)], chainId: CHAIN_ID });
    envelopes.set(sealed.hash, sealed.text);
    txs.push({ txhash: `${seq}`.padStart(64, "F"), height: `${1000 + seq}`, timestamp: `2026-12-02T10:0${seq}:05Z`, code: 0, tx: { body: { memo: encodeMemo({ seq, hash: sealed.hash }) } } });
    prev = sealed.hash;
  });
  return { envelopes, txs };
}

export async function mockNetwork(page: Page) {
  const { envelopes, txs } = buildTrail();
  await page.route(`${REST}/cosmos/tx/v1beta1/txs?**`, (route) => route.fulfill({ json: { tx_responses: txs } }));
  await page.route(`${REST}/cosmos/bank/v1beta1/balances/**`, (route) => route.fulfill({ json: { balance: { denom: "uqor", amount: "0" } } }));
  await page.route(`${REST}/qorechain/pqc/v1/**`, (route) => route.fulfill({ json: { found: false } }));
  await page.route("**/api/envelopes/*", (route) => {
    const text = envelopes.get(route.request().url().split("/").pop()!);
    return text ? route.fulfill({ body: text }) : route.fulfill({ status: 404, json: { error: "No record with this hash" } });
  });
  await page.route("**/api/cards/*", (route) => route.fulfill({ status: 404, json: { error: "No recipient card" } }));
  return { card: issueRecipientCard(auditor, CHAIN_ID) };
}

export const useKeyring = (page: Page, phrase: string) =>
  page.addInitScript((value) => window.localStorage.setItem("blackbox.keyring.v1", value), phrase);
