import { BookOpen, Cable, KeyRound, ScrollText } from "lucide-react";
import { NavLink } from "react-router-dom";

import { network, REPO_URL } from "../lib/config";
import { IdentityChip } from "./IdentityChip";
import { Wordmark } from "./Wordmark";

const NAV = [
  { to: "/console", label: "Trail", icon: ScrollText, end: true },
  { to: "/console/keyring", label: "Keyring", icon: KeyRound, end: false },
  { to: "/console/integrate", label: "Integrate", icon: Cable, end: false },
];

export function Shell({ title, actions, children }: { title: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-midnight md:grid md:grid-cols-[228px_1fr]">
      <aside className="flex items-center justify-between px-4 py-3 md:sticky md:top-0 md:h-dvh md:flex-col md:items-stretch md:justify-start md:px-4 md:py-5">
        <Wordmark />
        <nav className="flex gap-1 md:mt-8 md:flex-col" aria-label="Console">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              aria-label={label}
              className={({ isActive }) =>
                `flex h-9 items-center gap-2.5 rounded-lg px-3 text-sm font-medium transition-colors ${isActive ? "bg-raised text-frost" : "text-muted hover:text-frost"}`
              }
            >
              <Icon className="size-4" aria-hidden />
              <span className="hidden sm:inline">{label}</span>
            </NavLink>
          ))}
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="hidden h-9 items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-muted transition-colors hover:text-frost md:flex"
          >
            <BookOpen className="size-4" aria-hidden />
            Source
          </a>
        </nav>
        <p className="mt-auto hidden text-xs leading-relaxed text-muted md:block">
          {network.chainId}
          <br />
          QoreChain testnet
        </p>
      </aside>
      <div className="flex min-w-0 flex-col md:h-dvh md:pb-2 md:pr-2">
        <header className="flex h-14 shrink-0 items-center justify-between gap-4 px-4 md:px-2">
          <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
          <div className="flex items-center gap-2">
            {actions}
            <IdentityChip />
          </div>
        </header>
        <main className="min-h-0 flex-1 overflow-auto bg-sheet p-4 md:rounded-2xl md:border md:border-edge md:p-6">{children}</main>
      </div>
    </div>
  );
}
