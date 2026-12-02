import type { TrailReport } from "@blackbox/recorder";

import { network } from "../../lib/config";

export function buildAuditReport(agent: string, auditor: string | null, report: TrailReport) {
  return {
    kind: "blackbox-audit-report",
    version: 1,
    generatedAt: new Date().toISOString(),
    chainId: network.chainId,
    agent,
    auditor,
    intact: report.intact,
    decisions: report.entries.length,
    verified: report.verified,
    entries: report.entries.map(({ anchor, status, issue, record }) => ({
      seq: anchor.seq,
      status,
      issue,
      envelopeSha256: anchor.hash,
      anchorTx: anchor.txHash,
      height: anchor.height,
      anchoredAt: anchor.timestamp,
      record: record ?? null,
    })),
  };
}

export function downloadJson(filename: string, data: unknown) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: filename });
  link.click();
  URL.revokeObjectURL(url);
}
