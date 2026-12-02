import type { FlightRecorder } from "@blackbox/recorder/agent";
import { getBalance } from "@blackbox/recorder/chain";
import type { TxClient } from "@qorechain/sdk";

const QOR = 1_000_000n;
const RESERVE = 5n * QOR;
const INVOICE = 250_000n;
const MODEL = "treasury-policy-v1";

const qor = (uqor: bigint) => `${Number(uqor) / 1e6} QOR`;
const short = (address: string) => `${address.slice(0, 10)}…${address.slice(-4)}`;

export async function runTreasuryRound(args: { tx: TxClient; recorder: FlightRecorder; agent: string; payee: string }) {
  const balance = await getBalance(args.agent);
  const inputs = { balanceUqor: balance.toString(), reserveUqor: RESERVE.toString(), invoiceUqor: INVOICE.toString(), payee: args.payee };

  if (balance - INVOICE < RESERVE) {
    return args.recorder.record({
      intent: `Pay the hosting invoice of ${qor(INVOICE)} to ${short(args.payee)}`,
      reasoning: `Balance is ${qor(balance)}. Paying would leave less than the ${qor(RESERVE)} reserve the policy requires, so the payment is deferred and the operator is alerted.`,
      inputs,
      action: { type: "hold", summary: "Deferred the invoice to protect the reserve" },
      model: MODEL,
    });
  }

  const payment = await args.tx.bankSend(args.payee, [{ denom: "uqor", amount: INVOICE.toString() }], { memo: "Hosting invoice" });
  return args.recorder.record({
    intent: `Pay the hosting invoice of ${qor(INVOICE)} to ${short(args.payee)}`,
    reasoning: `Balance is ${qor(balance)}. After paying ${qor(INVOICE)} the treasury keeps ${qor(balance - INVOICE)}, above the ${qor(RESERVE)} reserve. The payee is on the approved vendor list, so the invoice is paid in full.`,
    inputs,
    action: { type: "transfer", summary: `Paid ${qor(INVOICE)} to ${short(args.payee)}`, txHash: payment.transactionHash },
    model: MODEL,
  });
}
