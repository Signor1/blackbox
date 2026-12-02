import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { shortHash } from "../lib/format";

export function Hash({ value, href, size = 8 }: { value: string; href?: string; size?: number }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(value).catch(() => undefined);
    setCopied(true);
    toast.success("Copied to clipboard");
    window.setTimeout(() => setCopied(false), 1200);
  };
  const text = <span className="font-mono text-[13px]">{shortHash(value, size)}</span>;
  return (
    <span className="inline-flex items-center gap-1.5">
      {href ? (
        <a href={href} target="_blank" rel="noreferrer" className="text-frost underline decoration-edge underline-offset-4 hover:decoration-mint">
          {text}
        </a>
      ) : (
        text
      )}
      <button type="button" onClick={copy} aria-label={`Copy ${value}`} className="text-muted transition-colors hover:text-frost">
        {copied ? <Check className="size-3.5 text-mint" /> : <Copy className="size-3.5" />}
      </button>
    </span>
  );
}
