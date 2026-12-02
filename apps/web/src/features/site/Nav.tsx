import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { BlackboxMark } from "../../components/Wordmark";

const LINKS = [
  { name: "Product", href: "#product" },
  { name: "How it works", href: "#how" },
  { name: "Live demo", href: "#demo" },
  { name: "Security", href: "#security" },
  { name: "Pricing", href: "#pricing" },
  { name: "Docs", href: "/docs" },
];

const NavLink = ({ href, className, onClick, children }: { href: string; className: string; onClick?: () => void; children: React.ReactNode }) =>
  href.startsWith("/") ? (
    <Link to={href} className={className} onClick={onClick}>
      {children}
    </Link>
  ) : (
    <a href={href} className={className} onClick={onClick}>
      {children}
    </a>
  );

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const compact = scrolled || open;

  return (
    <header className={`fixed z-50 transition-all duration-500 ${scrolled ? "left-4 right-4 top-4" : "left-0 right-0 top-0"}`}>
      <nav
        className={`mx-auto transition-all duration-500 ${
          compact ? "max-w-[1200px] rounded-2xl border border-frost/10 bg-midnight/80 shadow-lg backdrop-blur-xl" : "max-w-[1400px] bg-transparent"
        }`}
        aria-label="Main"
      >
        <div className={`flex items-center justify-between px-6 transition-all duration-500 lg:px-8 ${scrolled ? "h-14" : "h-20"}`}>
          <Link to="/" className="flex items-center gap-2.5" aria-label="Blackbox home">
            <BlackboxMark className={`transition-all duration-500 ${scrolled ? "size-6" : "size-7"}`} />
            <span className={`font-display tracking-tight transition-all duration-500 ${scrolled ? "text-xl" : "text-2xl"}`}>Blackbox</span>
          </Link>

          <div className="hidden items-center gap-10 lg:flex">
            {LINKS.map((link) => (
              <NavLink key={link.name} href={link.href} className="group relative text-sm text-frost/70 transition-colors hover:text-frost">
                {link.name}
                <span className="absolute -bottom-1 left-0 h-px w-0 bg-mint transition-all duration-300 group-hover:w-full" />
              </NavLink>
            ))}
          </div>

          <div className="hidden items-center gap-4 lg:flex">
            <a href="https://github.com/Signor1/blackbox" className="text-sm text-frost/70 transition-colors hover:text-frost">
              GitHub
            </a>
            <Link
              to="/console"
              className={`inline-flex items-center rounded-full bg-mint font-medium text-mint-ink transition-all duration-500 hover:bg-[#6ff5c2] ${scrolled ? "h-8 px-4 text-xs" : "h-10 px-6 text-sm"}`}
            >
              Open console
            </Link>
          </div>

          <button type="button" onClick={() => setOpen((o) => !o)} className="p-2 lg:hidden" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open}>
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </nav>

      <div className={`fixed inset-0 z-[-1] bg-midnight transition-opacity duration-500 lg:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}>
        <div className="flex h-full flex-col px-8 pb-8 pt-28">
          <div className="flex flex-1 flex-col justify-center gap-7">
            {LINKS.map((link, i) => (
              <NavLink
                key={link.name}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`font-display text-5xl transition-all duration-500 hover:text-muted ${open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"}`}
              >
                <span style={{ transitionDelay: open ? `${i * 70}ms` : "0ms" }}>{link.name}</span>
              </NavLink>
            ))}
          </div>
          <Link to="/console" onClick={() => setOpen(false)} className="flex h-14 items-center justify-center rounded-full bg-mint text-base font-medium text-mint-ink">
            Open console
          </Link>
        </div>
      </div>
    </header>
  );
}
