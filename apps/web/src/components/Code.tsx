import { Check, Copy } from "lucide-react";
import { Highlight, type PrismTheme } from "prism-react-renderer";
import { useState } from "react";

const theme: PrismTheme = {
  plain: { color: "#dce3ee", backgroundColor: "transparent" },
  styles: [
    { types: ["comment", "prolog"], style: { color: "#5f6b80", fontStyle: "italic" } },
    { types: ["keyword", "builtin", "important"], style: { color: "#c3a6ff" } },
    { types: ["string", "char", "attr-value", "template-string"], style: { color: "#45f0ae" } },
    { types: ["function", "method"], style: { color: "#7cc7ff" } },
    { types: ["number", "boolean", "constant"], style: { color: "#f5c26b" } },
    { types: ["class-name", "maybe-class-name", "tag"], style: { color: "#ffd38a" } },
    { types: ["property", "attr-name"], style: { color: "#a9b8cc" } },
    { types: ["operator", "punctuation"], style: { color: "#8d98ab" } },
  ],
};

export function Code({ code, language = "tsx", title }: { code: string; language?: string; title?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(code).catch(() => undefined);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };
  return (
    <figure className="my-6 overflow-hidden rounded-lg border border-frost/10 bg-ink">
      <figcaption className="flex items-center justify-between border-b border-frost/10 px-4 py-2.5 font-mono text-xs text-muted">
        <span>{title ?? language}</span>
        <button type="button" onClick={copy} className="inline-flex items-center gap-1.5 transition-colors hover:text-frost" aria-label={`Copy ${title ?? "code"}`}>
          {copied ? <Check className="size-3.5 text-mint" /> : <Copy className="size-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </figcaption>
      <Highlight code={code.trim()} language={language} theme={theme}>
        {({ tokens, getLineProps, getTokenProps }) => (
          <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed">
            {tokens.map((line, i) => (
              <div key={i} {...getLineProps({ line })}>
                {line.map((token, j) => (
                  <span key={j} {...getTokenProps({ token })} />
                ))}
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </figure>
  );
}
