import { Link } from "react-router-dom";

import { Wordmark } from "../components/Wordmark";

export function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-start justify-between bg-midnight px-5 py-6 sm:px-8">
      <Wordmark />
      <div className="max-w-xl">
        <h1 className="text-[clamp(2.5rem,6vw,4.5rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">Nothing was recorded here.</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">The page you asked for does not exist. The trail you came for probably does.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/console" className="inline-flex h-12 items-center rounded-full bg-mint px-7 font-semibold text-mint-ink">
            Open the console
          </Link>
          <Link to="/" className="inline-flex h-12 items-center rounded-full bg-raised px-7 font-semibold">
            Back home
          </Link>
        </div>
      </div>
      <span className="text-sm text-muted">Error 404</span>
    </main>
  );
}
