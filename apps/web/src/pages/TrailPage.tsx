import { RefreshCw, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { Button } from "../components/Button";
import { Shell } from "../components/Shell";
import { RecordDetail } from "../features/trail/RecordDetail";
import { TrailSummary } from "../features/trail/TrailSummary";
import { TrailTable } from "../features/trail/TrailTable";
import { useTrail } from "../features/trail/useTrail";
import { DEMO_AGENT } from "../lib/config";
import { useConsole } from "./ConsoleLayout";

const ADDRESS = /^qor1[02-9ac-hj-np-z]{38,58}$/;

export function TrailPage() {
  const { keyring } = useConsole();
  const { report, loading, error, load } = useTrail();
  const [agent, setAgent] = useState(DEMO_AGENT);
  const [selected, setSelected] = useState<number | null>(null);
  const [tampered, setTampered] = useState<number | null>(null);
  const keys = keyring.identity?.sealKeys;

  useEffect(() => {
    if (ADDRESS.test(agent)) void load(agent, keys, tampered);
    // Reload when the keyring or the simulation changes, not on every keystroke.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keys, tampered, load]);

  const entries = report?.entries ?? [];
  const current = entries.find((e) => e.anchor.seq === selected) ?? entries.at(-1) ?? null;

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (ADDRESS.test(agent.trim())) void load(agent.trim(), keys, tampered);
  };

  return (
    <Shell
      title="Agent trail"
      actions={
        <Button variant="secondary" onClick={() => void load(agent.trim(), keys, tampered)} disabled={loading || !ADDRESS.test(agent.trim())}>
          <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} aria-hidden />
          Refresh
        </Button>
      }
    >
      <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Agent address</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            value={agent}
            onChange={(e) => setAgent(e.target.value)}
            placeholder="Agent address, qor1…"
            spellCheck={false}
            className="h-10 w-full rounded-full bg-raised pl-10 pr-4 font-mono text-[13px] text-frost placeholder:font-sans placeholder:text-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-mint"
          />
        </label>
        <Button type="submit" disabled={loading}>
          Open trail
        </Button>
      </form>

      {!keys && (
        <p className="mt-4 rounded-xl bg-raised/60 px-4 py-3 text-sm text-muted">
          Records stay sealed until you open them with an auditor keyring.{" "}
          <Link to="/console/keyring" className="font-semibold text-mint hover:underline">
            Set up your keyring
          </Link>
        </p>
      )}
      {error && <p className="mt-4 rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>}

      {report && (
        <div className="mt-6 space-y-6">
          <TrailSummary report={report} />
          {entries.length === 0 ? (
            <p className="py-16 text-center text-muted">This agent has not anchored a decision yet.</p>
          ) : (
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_440px]">
              <section aria-label="Decisions">
                <TrailTable entries={entries} selected={current?.anchor.seq ?? null} onSelect={setSelected} />
                <label className="mt-5 flex items-center gap-3 text-sm text-muted">
                  <input
                    type="checkbox"
                    className="size-4 accent-[#45F0AE]"
                    checked={tampered !== null}
                    onChange={(e) => setTampered(e.target.checked ? (current?.anchor.seq ?? 0) : null)}
                  />
                  Simulate a rewritten record: flip one byte of decision {current?.anchor.seq ?? 0} in this browser before checking it
                </label>
              </section>
              {current && <RecordDetail entry={current} />}
            </div>
          )}
        </div>
      )}
      {!report && loading && <p className="py-16 text-center text-muted">Reading anchors from {"qorechain-diana"}…</p>}
    </Shell>
  );
}
