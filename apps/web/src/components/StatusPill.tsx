import type { Tone } from "../features/trail/status";

const TONES: Record<Tone, string> = {
  ok: "bg-mint/15 text-mint",
  neutral: "bg-frost/10 text-frost",
  bad: "bg-danger/15 text-danger",
};

export function StatusPill({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className={`inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold ${TONES[tone]}`}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {children}
    </span>
  );
}
