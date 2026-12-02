import { Download, KeyRound, RefreshCw, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import { Button } from "../components/Button";
import { Shell } from "../components/Shell";
import { TrailSkeleton } from "../components/Skeleton";
import { FilterTabs, matchesFilter, type TrailFilter } from "../features/trail/FilterTabs";
import { buildAuditReport, downloadJson } from "../features/trail/report";
import { RecordDetail } from "../features/trail/RecordDetail";
import { TrailSummary } from "../features/trail/TrailSummary";
import { TrailTable } from "../features/trail/TrailTable";
import { useTrail } from "../features/trail/useTrail";
import { DEMO_AGENT } from "../lib/config";
import { shortAddress } from "../lib/format";
import { useConsole } from "./ConsoleLayout";

const ADDRESS = /^qor1[02-9ac-hj-np-z]{38,58}$/;

export function TrailPage() {
  const { keyring } = useConsole();
  const { report, loading, error, load } = useTrail();
  const [params, setParams] = useSearchParams();
  const agent = params.get("agent") ?? DEMO_AGENT;
  const selected = params.has("seq") ? Number(params.get("seq")) : null;
  const [draft, setDraft] = useState(agent);
  const [tampered, setTampered] = useState<number | null>(null);
  const [filter, setFilter] = useState<TrailFilter>("all");
  const keys = keyring.identity?.sealKeys;

  useEffect(() => {
    if (params.get("auditor") === "demo" && !keyring.identity) keyring.useDemo();
  }, [params, keyring]);

  const waitingForDemoKey = params.get("auditor") === "demo" && !keys;

  useEffect(() => {
    setDraft(agent);
    if (ADDRESS.test(agent) && !waitingForDemoKey) void load(agent, keys, tampered);
  }, [agent, keys, tampered, load, waitingForDemoKey]);

  const allEntries = useMemo(() => report?.entries ?? [], [report]);
  const entries = useMemo(() => allEntries.filter((e) => matchesFilter(e, filter)), [allEntries, filter]);
  const current = entries.find((e) => e.anchor.seq === selected) ?? entries.at(-1) ?? null;
  const index = current ? entries.indexOf(current) : -1;

  const update = (next: Record<string, string | null>) => {
    const merged = new URLSearchParams(params);
    merged.delete("auditor");
    for (const [key, value] of Object.entries(next)) value === null ? merged.delete(key) : merged.set(key, value);
    setParams(merged, { replace: true });
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const value = draft.trim();
    if (ADDRESS.test(value)) update({ agent: value, seq: null });
  };

  const exportReport = () => {
    if (!report) return;
    downloadJson(`blackbox-audit-${agent.slice(0, 12)}.json`, buildAuditReport(agent, keyring.identity?.address ?? null, report));
    toast.success("Audit report exported", { description: `${report.entries.length} decisions, ${report.intact ? "trail intact" : "problems found"}` });
  };

  return (
    <Shell
      title="Agent trail"
      actions={
        <>
          <Button variant="secondary" onClick={exportReport} disabled={!report?.entries.length} aria-label="Export audit report">
            <Download className="size-4" aria-hidden />
            <span className="hidden sm:inline">Export report</span>
          </Button>
          <Button variant="secondary" onClick={() => void load(agent, keys, tampered)} disabled={loading || !ADDRESS.test(agent)} aria-label="Refresh trail">
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} aria-hidden />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Agent address</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Agent address, qor1…"
            spellCheck={false}
            className="h-10 w-full rounded-full bg-raised pl-10 pr-4 font-mono text-[13px] text-frost placeholder:font-sans placeholder:text-muted focus:outline-none focus-visible:ring-2 focus-visible:ring-mint"
          />
        </label>
        <Button type="submit" disabled={loading}>
          Open trail
        </Button>
      </form>

      <KeyBanner />
      {error && <p className="mt-4 rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>}

      {report && (
        <div className="mt-6 space-y-6">
          <TrailSummary report={report} />
          {allEntries.length === 0 ? (
            <div className="rounded-2xl bg-raised/40 px-6 py-14 text-center">
              <p className="text-base font-semibold">No decisions anchored yet</p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
                When {shortAddress(agent)} records its first decision, it appears here within a block.{" "}
                <Link to="/console/integrate" className="font-semibold text-mint hover:underline">
                  Connect an agent
                </Link>
              </p>
            </div>
          ) : (
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_440px]">
              <section aria-label="Decisions">
                <FilterTabs entries={allEntries} value={filter} onChange={setFilter} />
                {entries.length === 0 && <p className="py-10 text-center text-sm text-muted">No decisions match this filter.</p>}
                <TrailTable entries={entries} selected={current?.anchor.seq ?? null} onSelect={(seq) => update({ seq: String(seq) })} />
                <label className="mt-5 flex items-start gap-3 text-sm leading-relaxed text-muted">
                  <input
                    type="checkbox"
                    className="mt-0.5 size-4 shrink-0 accent-[#45F0AE]"
                    checked={tampered !== null}
                    onChange={(e) => setTampered(e.target.checked ? (current?.anchor.seq ?? 0) : null)}
                  />
                  Simulate a rewritten record: flip one byte of decision {current?.anchor.seq ?? 0} in this browser before checking it
                </label>
              </section>
              {current && (
                <RecordDetail
                  entry={current}
                  onPrevious={index > 0 ? () => update({ seq: String(entries[index - 1]!.anchor.seq) }) : undefined}
                  onNext={index < entries.length - 1 ? () => update({ seq: String(entries[index + 1]!.anchor.seq) }) : undefined}
                />
              )}
            </div>
          )}
        </div>
      )}
      {!report && loading && <TrailSkeleton />}
    </Shell>
  );
}

function KeyBanner() {
  const { keyring } = useConsole();
  if (keyring.identity && !keyring.isDemo) return null;
  if (keyring.isDemo) {
    return (
      <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl bg-mint/10 px-4 py-3 text-sm text-frost">
        <KeyRound className="size-4 text-mint" aria-hidden />
        You are reading as the public demo auditor. Its key is the published BIP-39 test phrase, so anything sealed to it is open to everyone.
        <Link to="/console/keyring" className="font-semibold text-mint hover:underline">
          Use your own keyring
        </Link>
      </p>
    );
  }
  return (
    <div className="mt-4 flex flex-col gap-3 rounded-xl bg-raised/60 px-4 py-3 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
      <p>Records stay sealed until you open them with an auditor keyring. The demo agent also seals to a public demo auditor.</p>
      <div className="flex shrink-0 gap-2">
        <Button variant="secondary" className="h-9" onClick={keyring.useDemo}>
          Use demo auditor
        </Button>
        <Link to="/console/keyring" className="inline-flex h-9 items-center rounded-full px-4 font-semibold text-mint hover:underline">
          Set up mine
        </Link>
      </div>
    </div>
  );
}
