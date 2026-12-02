import { Lock } from "lucide-react";
import type { ReactNode } from "react";

export function BrowserFrame({ url, children, actions }: { url: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl bg-sheet ring-1 ring-line shadow-[0_40px_120px_-40px_rgb(69_240_174_/_0.18)]">
      <div className="flex items-center gap-3 border-b border-line px-4 py-2.5">
        <div className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-edge" />
          <span className="size-2.5 rounded-full bg-edge" />
          <span className="size-2.5 rounded-full bg-edge" />
        </div>
        <div className="mx-auto flex min-w-0 items-center gap-2 rounded-md bg-midnight/70 px-3 py-1 font-mono text-[12px] text-muted">
          <Lock className="size-3" aria-hidden />
          <span className="truncate">{url}</span>
        </div>
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      </div>
      {children}
    </div>
  );
}
