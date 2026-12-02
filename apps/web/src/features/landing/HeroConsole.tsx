import { RotateCcw, ShieldAlert } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { BrowserFrame } from "../../components/BrowserFrame";
import { RecordDetail } from "../trail/RecordDetail";
import { TrailSummary } from "../trail/TrailSummary";
import { TrailTable } from "../trail/TrailTable";
import { useTrail } from "../trail/useTrail";
import { DEMO_AGENT } from "../../lib/config";
import { demoSealKeys } from "../../lib/demo";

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
    <BrowserFrame
      url="blackbox-qorechain.netlify.app/console"
      actions={
        <button
          type="button"
          onClick={rewrite}
          disabled={!current}
          aria-label={tampered === null ? "Rewrite a record" : "Restore"}
          className={`inline-flex h-8 items-center gap-2 rounded-md px-3 text-[13px] font-semibold transition-[background-color,transform] active:scale-[0.97] ${
            tampered === null ? "bg-danger/15 text-danger hover:bg-danger/25" : "bg-raised text-frost hover:bg-edge"
          }`}
        >
          {tampered === null ? <ShieldAlert className="size-3.5" aria-hidden /> : <RotateCcw className="size-3.5" aria-hidden />}
          <span className="hidden sm:inline">{tampered === null ? "Rewrite a record" : "Restore"}</span>
        </button>
      }
    >
      <div className="p-3 sm:p-5" data-ui>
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
          <p className="py-24 text-center text-sm text-muted">{error ?? (loading ? "Reading the trail from QoreChain…" : "")}</p>
        )}
      </div>
    </BrowserFrame>
  );
}
