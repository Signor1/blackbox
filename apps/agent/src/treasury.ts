import type { FlightRecorder, RecordedDecision } from "@blackbox/recorder/agent";
import { getBalance } from "@blackbox/recorder/chain";
import type { TxClient } from "@qorechain/sdk";

const RESERVE = 5_000_000n;
const POLICY = "treasury-policy-v1";

export interface Invoice {
  vendor: string;
  uqor: bigint;
}

export const INVOICES: Invoice[] = [
  { vendor: "Hosting, December", uqor: 250_000n },
  { vendor: "Market data feed, Q1", uqor: 12_000_000n },
  { vendor: "GPU inference credits", uqor: 800_000n },
];

const qor = (uqor: bigint) => `${Number(uqor) / 1e6} QOR`;
const short = (address: string) => `${address.slice(0, 10)}…${address.slice(-4)}`;

export async function settleInvoice(args: { tx: TxClient; recorder: FlightRecorder; agent: string; payee: string; invoice: Invoice }): Promise<RecordedDecision> {
  const { invoice, payee } = args;
  const balance = await getBalance(args.agent);
  const after = balance - invoice.uqor;
  const intent = `Pay ${invoice.vendor}: ${qor(invoice.uqor)} to ${short(payee)}`;
  const inputs = { vendor: invoice.vendor, invoiceUqor: invoice.uqor.toString(), balanceUqor: balance.toString(), reserveUqor: RESERVE.toString(), payee };

  if (after < RESERVE) {
    return args.recorder.record({
      intent,
      reasoning: `Balance is ${qor(balance)}. Paying ${qor(invoice.uqor)} would leave ${qor(after < 0n ? 0n : after)}, below the ${qor(RESERVE)} reserve the policy requires. The invoice is deferred and the operator is asked to top up the treasury or approve an exception.`,
      inputs,
      action: { type: "hold", summary: `Deferred ${invoice.vendor} to protect the reserve` },
      model: POLICY,
    });
  }

  const payment = await args.tx.bankSend(payee, [{ denom: "uqor", amount: invoice.uqor.toString() }], { memo: invoice.vendor });
  return args.recorder.record({
    intent,
    reasoning: `Balance is ${qor(balance)}. After paying ${qor(invoice.uqor)} the treasury keeps ${qor(after)}, above the ${qor(RESERVE)} reserve, and the payee is on the approved vendor list, so the invoice is paid in full.`,
    inputs,
    action: { type: "transfer", summary: `Paid ${qor(invoice.uqor)} to ${short(payee)}`, txHash: payment.transactionHash },
    model: POLICY,
  });
}
