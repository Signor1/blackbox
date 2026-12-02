import { Link } from "react-router-dom";

export function Wordmark() {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 text-[15px] font-bold tracking-tight text-frost">
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
        <rect width="32" height="32" rx="7" fill="#161e2e" />
        <rect x="8" y="8" width="16" height="16" rx="3" fill="#45F0AE" />
        <rect x="12" y="12" width="8" height="8" rx="1.5" fill="#0A0E17" />
      </svg>
      Blackbox
    </Link>
  );
}
