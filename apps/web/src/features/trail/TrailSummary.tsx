import type { TrailReport } from "@blackbox/recorder";

import { formatTime } from "../../lib/format";

export function TrailSummary({ report }: { report: TrailReport }) {
  const problems = report.entries.filter((e) => !["verified", "sealed"].includes(e.status)).length;
  const last = report.entries.at(-1)?.anchor;
  const cells = [
    { label: "Anchored decisions", value: report.entries.length.toString() },
    { label: "Opened and verified", value: report.verified.toString() },
    { label: "Integrity", value: report.intact ? "Intact" : `${problems} ${problems === 1 ? "problem" : "problems"}`, tone: report.intact ? "text-mint" : "text-danger" },
    { label: "Latest anchor", value: last ? `#${last.height.toLocaleString("en-US")}` : "None yet", sub: last ? formatTime(last.timestamp) : undefined },
  ];
  return (
    <dl className="grid grid-cols-2 gap-1.5 rounded-2xl bg-midnight/60 p-1.5 lg:grid-cols-4">
      {cells.map((cell) => (
        <div key={cell.label} className="rounded-xl bg-raised/60 px-4 py-3.5">
          <dt className="text-sm font-medium text-muted">{cell.label}</dt>
          <dd className={`mt-1 text-xl font-semibold tabular-nums tracking-tight sm:text-2xl ${cell.tone ?? ""}`}>
            {cell.value}
            {cell.sub && <span className="mt-0.5 block text-sm font-medium text-muted">{cell.sub}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
