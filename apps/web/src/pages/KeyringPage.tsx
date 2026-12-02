import { CheckCircle2, Circle, Eye, EyeOff, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "../components/Button";
import { Hash } from "../components/Hash";
import { Shell } from "../components/Shell";
import { sendWithQorex } from "../features/wallet/qorex";
import { explorerAccount, explorerTx } from "../lib/config";
import { errorMessage, formatQor } from "../lib/format";
import { useConsole } from "./ConsoleLayout";

const FUNDING = 3_000_000n;
const MIN_FOR_KEYS = 200_000n;

function Step({ done, title, children }: { done: boolean; title: string; children: React.ReactNode }) {
  return (
    <li className="grid grid-cols-[28px_1fr] gap-3 py-5">
      {done ? <CheckCircle2 className="mt-0.5 size-5 text-mint" aria-label="Done" /> : <Circle className="mt-0.5 size-5 text-muted" aria-label="To do" />}
      <div>
        <h2 className="text-base font-semibold">{title}</h2>
        <div className="mt-2 space-y-3 text-sm leading-relaxed text-muted">{children}</div>
      </div>
    </li>
  );
}

export function KeyringPage() {
  const { keyring, qorex } = useConsole();
  const { identity, mnemonic, status, step } = keyring;
  const [phrase, setPhrase] = useState("");
  const [reveal, setReveal] = useState(false);
  const [fundTx, setFundTx] = useState<string | null>(null);
  const [fundError, setFundError] = useState<string | null>(null);
  const [funding, setFunding] = useState(false);

  const funded = (status?.balance ?? 0n) >= MIN_FOR_KEYS || Boolean(status?.kemRegistered);
  const active = Boolean(status?.pqcRegistered && status.kemRegistered && status.cardPublished);

  const fund = async () => {
    if (!identity || !qorex.address) return;
    setFunding(true);
    setFundError(null);
    try {
      setFundTx(await sendWithQorex({ from: qorex.address, to: identity.address, uqor: FUNDING, memo: "Fund Blackbox auditor keyring" }));
      toast.success("Funding sent with QoreX", { description: "Signed with ML-DSA-87. The balance updates in a few seconds." });
      window.setTimeout(() => void keyring.refresh(), 6000);
    } catch (err) {
      setFundError(errorMessage(err));
    } finally {
      setFunding(false);
    }
  };

  return (
    <Shell title="Auditor keyring">
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_380px]">
        <ol className="divide-y divide-edge/70">
          <Step done={Boolean(identity)} title="Create the keyring">
            <p>
              One recovery phrase gives you a QoreChain account, its ML-DSA-87 signing key and an ML-KEM-1024 encryption key. It stays in this browser; write
              it down.
            </p>
            {identity ? (
              <div className="space-y-3">
                {keyring.isDemo && (
                  <p className="rounded-xl bg-mint/10 px-3 py-2 text-frost">
                    This is the public demo auditor. Its phrase is the published BIP-39 test vector, so never send it value or seal anything private to it.
                  </p>
                )}
                <p className="text-frost">
                  Account <Hash value={identity.address} href={explorerAccount(identity.address)} size={10} />
                </p>
                <div className="rounded-xl bg-midnight p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted">Recovery phrase</span>
                    <button type="button" onClick={() => setReveal((r) => !r)} className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-frost">
                      {reveal ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                      {reveal ? "Hide" : "Show"}
                    </button>
                  </div>
                  <p className={`mt-2 font-mono text-[13px] leading-relaxed text-frost ${reveal ? "" : "select-none blur-sm"}`}>{mnemonic}</p>
                </div>
                <Button variant="ghost" className="px-0" onClick={keyring.forget}>
                  Forget this keyring
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <Button onClick={keyring.create}>Create a new keyring</Button>
                  <Button variant="secondary" onClick={keyring.useDemo}>
                    Use the public demo auditor
                  </Button>
                </div>
                <form
                  className="flex flex-col gap-2 sm:flex-row"
                  onSubmit={(e) => {
                    e.preventDefault();
                    keyring.adopt(phrase);
                  }}
                >
                  <input
                    value={phrase}
                    onChange={(e) => setPhrase(e.target.value)}
                    placeholder="Or paste a recovery phrase"
                    aria-label="Recovery phrase"
                    autoComplete="off"
                    spellCheck={false}
                    className="h-10 flex-1 rounded-md bg-raised px-4 text-frost placeholder:text-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-mint"
                  />
                  <Button type="submit" variant="secondary">
                    Import
                  </Button>
                </form>
              </div>
            )}
          </Step>

          <Step done={funded} title="Fund it from QoreX">
            <p>Registering keys costs about 0.12 QOR in fees. Send {formatQor(FUNDING)} from your QoreX wallet; QoreX signs it with ML-DSA-87.</p>
            {identity && (
              <div className="flex flex-wrap items-center gap-3">
                {qorex.address ? (
                  <Button onClick={fund} disabled={funding}>
                    {funding && <Loader2 className="size-4 animate-spin" />}
                    Send {formatQor(FUNDING)} with QoreX
                  </Button>
                ) : (
                  <Button onClick={qorex.connect} disabled={!qorex.installed}>
                    {qorex.installed ? "Connect QoreX" : "QoreX not detected"}
                  </Button>
                )}
                <span className="text-frost tabular-nums">Balance {status ? formatQor(status.balance) : "loading"}</span>
              </div>
            )}
            {qorex.address && <p>Connected: <span className="font-mono text-[13px] text-frost">{qorex.address}</span></p>}
            {fundTx && (
              <p className="text-frost">
                Sent: <Hash value={fundTx} href={explorerTx(fundTx)} />
              </p>
            )}
            {(fundError ?? qorex.error) && <p className="text-danger">{fundError ?? qorex.error}</p>}
          </Step>

          <Step done={active} title="Register your keys on chain">
            <p>
              Registers your ML-DSA-87 key with a proof of possession, publishes your ML-KEM-1024 key to the chain's registry, and signs a recipient card that binds
              the two. Agents seal records to you only after checking that card against the chain.
            </p>
            {identity && (
              <Button onClick={keyring.activate} disabled={!funded || step !== "idle" || active}>
                {step !== "idle" && <Loader2 className="size-4 animate-spin" />}
                {step === "registering" ? "Registering keys…" : step === "publishing" ? "Publishing card…" : active ? "Keys registered" : "Register keys"}
              </Button>
            )}
            {keyring.error && <p className="text-danger">{keyring.error}</p>}
          </Step>
        </ol>

        <aside className="h-fit rounded-2xl bg-raised/60 p-5">
          <h2 className="text-base font-semibold">On chain now</h2>
          <dl className="mt-3 divide-y divide-edge/70 text-sm">
            {[
              ["ML-DSA-87 signing key", status?.pqcRegistered],
              ["ML-KEM-1024 encryption key", status?.kemRegistered],
              ["Recipient card", status?.cardPublished],
            ].map(([label, ok]) => (
              <div key={label as string} className="flex items-center justify-between py-3">
                <dt className="text-muted">{label}</dt>
                <dd className={ok ? "font-semibold text-mint" : "text-muted"}>{status ? (ok ? (label === "Recipient card" ? "Published" : "Registered") : "Not yet") : "Checking"}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm leading-relaxed text-muted">
            Give your account address to the agent's operator. They add it to the agent's auditor list, and every later decision is sealed to you.
          </p>
        </aside>
      </div>
    </Shell>
  );
}
