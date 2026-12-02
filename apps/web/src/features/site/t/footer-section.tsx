import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";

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

function AnimatedWaveCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let time = 0;

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resize();
    window.addEventListener("resize", resize);

    const animate = () => {
      const width = canvas.offsetWidth;
      const height = canvas.offsetHeight;
      ctx.clearRect(0, 0, width, height);

      ctx.strokeStyle = "rgba(100, 200, 150, 0.3)";
      ctx.lineWidth = 1;

      for (let wave = 0; wave < 3; wave++) {
        ctx.beginPath();
        for (let x = 0; x <= width; x += 5) {
          const y =
            height * 0.5 +
            Math.sin(x * 0.01 + time + wave * 0.5) * 30 +
            Math.sin(x * 0.02 + time * 1.5 + wave) * 20;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      time += 0.02;
      animationId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full" />;
}

export function FooterSection() {
  return (
    <footer className="relative bg-ink">
      {/* Panoramic banner image */}
      <div className="relative w-full h-[340px] md:h-[420px] overflow-hidden">
        <img
          src="/media/footer.webp"
          alt="A glowing landscape at night"
          className="w-full h-full object-cover object-center"
        />
        {/* Gradient fade to black at bottom */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-ink" />
        {/* Subtle dark vignette on sides */}
        <div className="absolute inset-0 bg-gradient-to-r from-ink/40 via-transparent to-ink/40" />
      </div>

      {/* Footer content — black background, white text */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-12">
        {/* Main Footer */}
        <div className="py-16 lg:py-20">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-12 lg:gap-8">
            {/* Brand Column */}
            <div className="col-span-2">
              <a href="/" className="inline-flex items-center gap-2.5 mb-6">
                <BlackboxMark />
                <span className="text-2xl font-display text-frost">Blackbox</span>
              </a>

              <p className="text-frost/50 leading-relaxed mb-8 max-w-xs text-sm">
                The flight recorder for AI agents. Private reasoning, public proof, post-quantum by default.
              </p>

              {/* Social Links */}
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

            {/* Link Columns */}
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

        {/* Bottom Bar */}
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
