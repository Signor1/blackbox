import { Link } from "react-router-dom";

import { Wordmark } from "../../components/Wordmark";
import { network, REPO_URL } from "../../lib/config";

const COLUMNS = [
  {
    title: "Product",
    links: [
      ["Agent trail", "/console"],
      ["Auditor keyring", "/console/keyring"],
      ["Connect an agent", "/console/integrate"],
    ],
  },
  {
    title: "Developers",
    links: [
      ["Source on GitHub", REPO_URL],
      ["Threat model", `${REPO_URL}/blob/main/docs/THREAT_MODEL.md`],
      ["How AI built it", `${REPO_URL}/blob/main/AI_USAGE.md`],
    ],
  },
  {
    title: "QoreChain",
    links: [
      ["Documentation", "https://docs.qorechain.io"],
      ["Testnet explorer", "https://explore.qore.network"],
      ["Build Before Q-Day", "https://build.qorechain.io"],
    ],
  },
];

export function Footer() {
  return (
    <footer className="mx-auto max-w-[1280px] px-5 pb-10 pt-24 sm:px-8">
      <div className="grid gap-12 md:grid-cols-[1.3fr_repeat(3,1fr)]">
        <div>
          <Wordmark />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">The post-quantum flight recorder for AI agents. Running on {network.chainId}, QoreChain's testnet.</p>
        </div>
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-sm font-semibold">{column.title}</h2>
            <ul className="mt-4 space-y-3 text-sm text-muted">
              {column.links.map(([label, href]) => (
                <li key={label}>
                  {href.startsWith("/") ? (
                    <Link to={href} className="transition-colors hover:text-frost">
                      {label}
                    </Link>
                  ) : (
                    <a href={href} target="_blank" rel="noreferrer" className="transition-colors hover:text-frost">
                      {label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="mt-20 text-[clamp(4rem,17vw,15rem)] font-extrabold leading-[0.8] tracking-[-0.05em] text-raised" aria-hidden>
        Blackbox
      </p>
      <p className="mt-6 text-sm text-muted">Apache-2.0 · Built for Build Before Q-Day, 2026.</p>
    </footer>
  );
}
