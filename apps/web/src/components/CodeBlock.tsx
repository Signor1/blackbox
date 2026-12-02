import { Check, Copy } from "lucide-react";
import { useState } from "react";

export function CodeBlock({ code, label }: { code: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(code).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };
  return (
    <div className="overflow-hidden rounded-2xl bg-midnight">
      <div className="flex items-center justify-between px-4 pt-3 text-xs font-medium text-muted">
        {label}
        <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 transition-colors hover:text-frost" aria-label={`Copy ${label}`}>
          {copied ? <Check className="size-3.5 text-mint" /> : <Copy className="size-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-frost">
        <code>{code}</code>
      </pre>
    </div>
  );
}
