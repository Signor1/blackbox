import { Link } from "react-router-dom";

export function BlackboxMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <path d="M16 3 28 10v12l-12 7-12-7V10z" fill="#0f1522" />
      <path d="M16 17 28 10v12l-12 7z" fill="#161e2e" />
      <path d="M16 3 28 10 16 17 4 10z" fill="#45F0AE" />
      <path d="M10 6.5 22 13.5" stroke="#0A0E17" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M16 17v12M4 10l12 7 12-7" stroke="#DCE3EE" strokeOpacity="0.25" strokeWidth="0.8" fill="none" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 font-display text-2xl tracking-tight text-frost">
      <BlackboxMark />
      Blackbox
    </Link>
  );
}
