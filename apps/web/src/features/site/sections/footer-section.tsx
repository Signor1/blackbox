import { ArrowUpRight } from "lucide-react";

import { BlackboxMark } from "../../../components/Wordmark";

const REPO = "https://github.com/Signor1/blackbox";

const footerLinks = {
  Product: [
    { name: "How it works", href: "/#how" },
    { name: "Live demo", href: "/#demo" },
    { name: "Security", href: "/#security" },
    { name: "Pricing", href: "/#pricing" },
  ],
  Console: [
    { name: "Agent trail", href: "/console" },
    { name: "Auditor keyring", href: "/console/keyring" },
  ],
  Developers: [
    { name: "Docs", href: "/docs" },
    { name: "Source code", href: REPO },
    { name: "Threat model", href: `${REPO}/blob/main/docs/THREAT_MODEL.md` },
    { name: "How AI built it", href: `${REPO}/blob/main/AI_USAGE.md` },
  ],
  QoreChain: [
    { name: "Documentation", href: "https://docs.qorechain.io" },
    { name: "Explorer", href: "https://explore.qore.network" },
    { name: "Build Before Q-Day", href: "https://build.qorechain.io", badge: "2026" },
  ],
};

const socialLinks = [
  { name: "GitHub", href: REPO },
  { name: "QoreChain", href: "https://qorechain.io" },
];

export function FooterSection() {
  return (
    <footer className="relative bg-ink">
      <div className="relative w-full h-[340px] md:h-[420px] overflow-hidden">
        <img
          src="/media/footer.webp"
          alt="A glowing landscape at night"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-ink" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/40 via-transparent to-ink/40" />
      </div>

      <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-12">
        <div className="py-16 lg:py-20">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-12 lg:gap-8">
            <div className="col-span-2">
              <a href="/" className="inline-flex items-center gap-2.5 mb-6">
                <BlackboxMark />
                <span className="text-2xl font-display text-frost">Blackbox</span>
              </a>

              <p className="text-frost/50 leading-relaxed mb-8 max-w-xs text-sm">
                The flight recorder for AI agents. Private reasoning, public proof, post-quantum by default.
              </p>

              <div className="flex gap-6">
                {socialLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    className="text-sm text-frost/40 hover:text-frost transition-colors flex items-center gap-1 group"
                  >
                    {link.name}
                    <ArrowUpRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </a>
                ))}
              </div>
            </div>

            {Object.entries(footerLinks).map(([title, links]) => (
              <div key={title}>
                <h3 className="text-sm font-medium text-frost mb-6">{title}</h3>
                <ul className="space-y-4">
                  {links.map((link) => (
                    <li key={link.name}>
                      <a
                        href={link.href}
                        className="text-sm text-frost/40 hover:text-frost transition-colors inline-flex items-center gap-2"
                      >
                        {link.name}
                        {"badge" in link && link.badge && (
                          <span className="text-xs px-2 py-0.5 bg-mint text-mint-ink rounded-full">
                            {link.badge}
                          </span>
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="py-8 border-t border-frost/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-frost/30">
            &copy; 2026 Blackbox. Open source under Apache-2.0.
          </p>

          <div className="flex items-center gap-4 text-sm text-frost/30">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#45F0AE]" />
              Live on qorechain-diana
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
