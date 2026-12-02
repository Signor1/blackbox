import { RotateCcw, ShieldAlert } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { RecordDetail } from "../trail/RecordDetail";
import { TrailSummary } from "../trail/TrailSummary";
import { TrailTable } from "../trail/TrailTable";
import { useTrail } from "../trail/useTrail";
import { DEMO_AGENT } from "../../lib/config";
import { demoSealKeys } from "../../lib/demo";
import { shortAddress } from "../../lib/format";

export function HeroConsole() {
  const { report, loading, error, load } = useTrail();
  const [selected, setSelected] = useState<number | null>(null);
  const [tampered, setTampered] = useState<number | null>(null);

  useEffect(() => {
    if (!DEMO_AGENT) return;
    const timer = window.setTimeout(() => void load(DEMO_AGENT, demoSealKeys(), tampered), 50);
    return () => window.clearTimeout(timer);
  }, [load, tampered]);

  const entries = useMemo(() => report?.entries ?? [], [report]);
  const verified = entries.filter((e) => e.status === "verified");
  const current = entries.find((e) => e.anchor.seq === selected) ?? verified.at(-2) ?? entries.at(-1) ?? null;

  const rewrite = () => {
    if (!current) return;
    setSelected(current.anchor.seq);
    setTampered(tampered === null ? current.anchor.seq : null);
  };

  return (
    <div className="overflow-hidden rounded-[28px] bg-sheet p-2 ring-1 ring-edge sm:p-3" data-ui>
      <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-3 text-sm">
          <span className="relative flex size-2 shrink-0">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-mint opacity-60" />
            <span className="relative inline-flex size-2 rounded-full bg-mint" />
          </span>
          <span className="truncate font-semibold">Live trail · demo treasury agent</span>
          <span className="hidden font-mono text-[13px] text-muted md:inline">{DEMO_AGENT && shortAddress(DEMO_AGENT)}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={rewrite}
            disabled={!current}
            className={`inline-flex h-9 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-[background-color,transform] active:scale-[0.97] ${
              tampered === null ? "bg-danger/15 text-danger hover:bg-danger/25" : "bg-raised text-frost hover:bg-edge"
            }`}
          >
            {tampered === null ? <ShieldAlert className="size-4" aria-hidden /> : <RotateCcw className="size-4" aria-hidden />}
            {tampered === null ? "Rewrite a record" : "Restore"}
          </button>
          <Link to={`/console?agent=${DEMO_AGENT}&auditor=demo`} className="hidden h-9 items-center rounded-full bg-raised px-4 text-sm font-semibold hover:bg-edge sm:inline-flex">
            Open in console
          </Link>
        </div>
      </div>

      <div className="rounded-[22px] bg-midnight/70 p-3 sm:p-5">
        {report ? (
          <div className="space-y-4">
            <TrailSummary report={report} />
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_400px]">
              <div className="min-w-0 overflow-x-auto">
                <TrailTable entries={entries} selected={current?.anchor.seq ?? null} onSelect={setSelected} />
              </div>
              {current && (
                <div className="lg:max-h-[520px] lg:overflow-y-auto lg:rounded-2xl">
                  <RecordDetail entry={current} />
                </div>
              )}
            </div>
          </div>
        ) : (
          <p className="py-24 text-center text-sm text-muted">{error ?? (loading ? "Reading anchors and opening sealed records…" : "")}</p>
        )}
      </div>
    </div>
  );
}
