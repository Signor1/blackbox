import { createFlightRecorder } from "@blackbox/recorder/agent";
import { connectSigner, ensureKeys, getBalance, listAnchors, TESTNET } from "@blackbox/recorder/chain";
import { deriveIdentity, issueRecipientCard, vaultClient, verifyTrail } from "@blackbox/recorder";

import { loadConfig } from "./config";
import { runTreasuryRound } from "./treasury";

const commands: Record<string, () => Promise<void>> = {
  async address() {
    console.log(deriveIdentity(loadConfig().mnemonic).address);
  },

  async setup() {
    const config = loadConfig();
    const identity = deriveIdentity(config.mnemonic);
    const tx = await connectSigner(identity);
    console.log(`Agent ${identity.address}: ${Number(await getBalance(identity.address)) / 1e6} QOR`);
    const { registeredKem } = await ensureKeys(tx, identity);
    await vaultClient(config.vaultUrl).putCard(issueRecipientCard(identity, TESTNET.chainId));
    console.log(`ML-DSA-87 key registered, KEM key ${registeredKem ? "registered now" : "already registered"}, card published`);
  },

  async fund() {
    const [to, amount] = process.argv.slice(3);
    if (!to || !amount) throw new Error("Usage: agent fund <qor1 address> <QOR>");
    const tx = await connectSigner(deriveIdentity(loadConfig().mnemonic));
    const { transactionHash } = await tx.bankSend(to, [{ denom: "uqor", amount: String(Math.round(Number(amount) * 1e6)) }]);
    console.log(`Sent ${amount} QOR to ${to}: ${TESTNET.explorer}/tx/${transactionHash}`);
  },

  async run() {
    const config = loadConfig();
    const identity = deriveIdentity(config.mnemonic);
    const tx = await connectSigner(identity);
    const recorder = await createFlightRecorder({ identity, tx, vault: vaultClient(config.vaultUrl), auditors: config.auditors });
    const rounds = Number(process.env.ROUNDS ?? 1);
    for (let i = 0; i < rounds; i++) {
      const { record, envelopeHash, anchorTx } = await runTreasuryRound({ tx, recorder, agent: identity.address, payee: config.payee });
      console.log(`#${record.seq} ${record.action.type}: ${record.action.summary}`);
      console.log(`   sealed ${envelopeHash}  anchored ${TESTNET.explorer}/tx/${anchorTx}`);
    }
  },
};

commands.verify = async () => {
  const agent = process.argv[3];
  if (!agent) throw new Error("Usage: agent verify <agent qor1 address>  (AGENT_MNEMONIC is the auditor's phrase)");
  const config = loadConfig();
  const vault = vaultClient(config.vaultUrl);
  const report = await verifyTrail({
    agent,
    chainId: TESTNET.chainId,
    anchors: await listAnchors(agent),
    keys: deriveIdentity(config.mnemonic).sealKeys,
    loadEnvelope: (hash) => vault.getEnvelope(hash),
  });
  for (const entry of report.entries) {
    console.log(`#${entry.anchor.seq} ${entry.status.padEnd(11)} ${entry.record?.intent ?? entry.issue ?? ""}`);
  }
  console.log(report.intact ? `Trail intact: ${report.verified}/${report.entries.length} verified` : "Trail has problems");
  if (!report.intact) process.exitCode = 2;
};

const command = commands[process.argv[2] ?? ""];
if (!command) {
  console.error(`Usage: agent <${Object.keys(commands).join("|")}>`);
  process.exit(1);
}
command().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
