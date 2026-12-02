import { ArrowUpRight } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { Wordmark } from "../components/Wordmark";
import { SECTIONS } from "../features/docs/content";
import { REPO_URL } from "../lib/config";

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids]);
  return active;
}

export function DocsPage() {
  const groups = useMemo(() => [...new Set(SECTIONS.map((s) => s.group))], []);
  const ids = useMemo(() => SECTIONS.map((s) => s.id), []);
  const active = useActiveSection(ids);

  return (
    <div className="min-h-dvh bg-midnight text-frost">
      <header className="sticky top-0 z-40 border-b border-frost/10 bg-midnight/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-6 lg:px-12">
          <div className="flex items-center gap-4">
            <Wordmark />
            <span className="rounded-full border border-frost/15 px-2.5 py-0.5 font-mono text-xs text-muted">Docs</span>
          </div>
          <nav className="flex items-center gap-6 text-sm" aria-label="Docs">
            <Link to="/" className="hidden text-frost/70 hover:text-frost sm:inline">
              Home
            </Link>
            <a href={REPO_URL} className="hidden items-center gap-1 text-frost/70 hover:text-frost sm:inline-flex">
              GitHub <ArrowUpRight className="size-3.5" aria-hidden />
            </a>
            <Link to="/console" className="inline-flex h-9 items-center rounded-full bg-mint px-4 font-medium text-mint-ink hover:bg-[#6ff5c2]">
              Open console
            </Link>
          </nav>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1400px] gap-12 px-6 lg:grid-cols-[240px_minmax(0,1fr)] lg:px-12">
        <aside className="hidden lg:block">
          <nav className="sticky top-16 max-h-[calc(100dvh-4rem)] overflow-y-auto py-10" aria-label="Sections">
            {groups.map((group) => (
              <div key={group} className="mb-8">
                <p className="mb-3 font-mono text-xs uppercase tracking-[0.08em] text-muted">{group}</p>
                <ul className="space-y-1 border-l border-frost/10">
                  {SECTIONS.filter((s) => s.group === group).map((s) => (
                    <li key={s.id}>
                      <a
                        href={`#${s.id}`}
                        className={`-ml-px block border-l py-1.5 pl-4 text-sm transition-colors ${
                          active === s.id ? "border-mint text-frost" : "border-transparent text-frost/60 hover:text-frost"
                        }`}
                      >
                        {s.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 max-w-3xl pb-32 pt-10">
          <label className="mb-8 block lg:hidden">
            <span className="sr-only">Jump to section</span>
            <select
              className="h-11 w-full rounded-lg border border-frost/15 bg-sheet px-3 text-sm"
              value={active}
              onChange={(e) => document.getElementById(e.target.value)?.scrollIntoView({ behavior: "smooth" })}
            >
              {SECTIONS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.group} · {s.title}
                </option>
              ))}
            </select>
          </label>

          <h1 className="font-display text-5xl tracking-tight lg:text-6xl">Blackbox docs</h1>
          <p className="mt-4 text-lg leading-relaxed text-muted">Everything you need to give an agent a flight recorder and to audit its trail.</p>

          {groups.map((group) => (
            <div key={group} className="mt-16">
              <p className="font-mono text-xs uppercase tracking-[0.08em] text-mint">{group}</p>
              {SECTIONS.filter((s) => s.group === group).map((s) => (
                <section key={s.id} id={s.id} className="scroll-mt-24 border-b border-frost/10 py-10 last:border-0">
                  <h2 className="font-display text-3xl tracking-tight">
                    <a href={`#${s.id}`} className="hover:text-mint">
                      {s.title}
                    </a>
                  </h2>
                  {s.body}
                </section>
              ))}
            </div>
          ))}
        </main>
      </div>
    </div>
  );
}
