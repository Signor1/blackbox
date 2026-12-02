import { useState, useEffect, useRef } from "react";
import { ArrowRight, Check, Zap } from "lucide-react";
import { Link } from "react-router-dom";

const ISSUES = "https://github.com/Signor1/blackbox/issues/new?title=Blackbox%20access%20request";

const plans = [
  {
    name: "Open source",
    description: "For builders and agents on testnet",
    price: { monthly: 0, annual: 0 },
    features: [
      "Recorder library, CLI and console",
      "Run your own sealed store",
      "Unlimited records, you pay only QoreChain fees",
      "Community support on GitHub",
    ],
    cta: "Read the docs",
    href: "/docs",
    highlight: false,
  },
  {
    name: "Team",
    description: "For companies running agents with real money",
    price: { monthly: 49, annual: 39 },
    features: [
      "Hosted sealed store, replicated in two regions",
      "Auditor console with unlimited seats",
      "Alerts the moment a trail breaks",
      "Signed audit reports, kept for seven years",
      "Priority support",
    ],
    cta: "Request access",
    href: ISSUES,
    highlight: true,
  },
  {
    name: "Regulated",
    description: "For banks, funds and supervised firms",
    price: { monthly: null, annual: null },
    features: [
      "Store in your own cloud or on premises",
      "Read keys and a portal for your regulator",
      "Mapped to EU AI Act record-keeping (Art. 12)",
      "Export to your SIEM",
      "SLA and audit support",
    ],
    cta: "Talk to us",
    href: ISSUES,
    highlight: false,
  },
];

export function PricingSection() {
  const [isAnnual] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.1 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section id="pricing" ref={sectionRef} className="relative py-32 lg:py-40">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        {/* Header - Dramatic offset */}
        <div className="grid lg:grid-cols-12 gap-8 mb-20">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-3 text-sm font-mono text-muted mb-8">
              <span className="w-12 h-px bg-frost/30" />
              Pricing
            </span>
            <h2 className={`text-6xl md:text-7xl lg:text-[128px] font-display tracking-tight leading-[0.9] transition-all duration-1000 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}>
              Free to start.
              <br />
              <span className="text-stroke">Paid to scale.</span>
            </h2>
            <p className="mt-8 max-w-xl text-xl leading-relaxed text-muted">
              Blackbox is free and open source on testnet today. Hosted plans start when QoreChain mainnet support ships. You pay per agent, never per record.
            </p>
          </div>
          
          <div className="lg:col-span-5 relative p-0 h-96 lg:h-auto">
            {/* Whale image */}
            <div className={`absolute inset-0 pointer-events-none transition-all duration-1000 delay-100 ${
              isVisible ? "opacity-100" : "opacity-0"
            }`}>
              <img
                src="/media/whale.webp"
                alt="A glowing whale"
                className="w-full h-full object-contain object-center"
              />
            </div>

          </div>
        </div>

        {/* Pricing cards - Horizontal layout with overlap */}
        <div className="relative">
          <div className="grid lg:grid-cols-3 gap-4 lg:gap-0">
            {plans.map((plan, index) => (
              <div
                key={plan.name}
                className={`relative bg-midnight border transition-all duration-700 ${
                  plan.highlight 
                    ? "border-mint lg:-mx-2 lg:z-10 lg:scale-105" 
                    : "border-frost/10 lg:first:-mr-2 lg:last:-ml-2"
                } ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"}`}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                {/* Popular badge */}
                {plan.highlight && (
                  <div className="absolute -top-4 left-8 right-8 flex justify-center">
                    <span className="inline-flex items-center gap-2 px-4 py-2 bg-mint text-mint-ink text-xs font-mono uppercase tracking-widest">
                      <Zap className="w-3 h-3" />
                      Most teams
                    </span>
                  </div>
                )}

                <div className="p-8 lg:p-10">
                  {/* Plan header */}
                  <div className="mb-8 pb-8 border-b border-frost/10">
                    <span className="font-mono text-xs text-muted">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="text-2xl lg:text-3xl font-display mt-2">{plan.name}</h3>
                    <p className="text-sm text-muted mt-2">{plan.description}</p>
                  </div>

                  {/* Price */}
                  <div className="mb-8">
                    {plan.price.monthly !== null ? (
                      <div className="flex items-baseline gap-2">
                        <span className="text-5xl lg:text-6xl font-display">
                          ${isAnnual ? plan.price.annual : plan.price.monthly}
                        </span>
                        <span className="text-muted text-sm">{plan.price.monthly ? "per agent / month" : "forever"}</span>
                      </div>
                    ) : (
                      <span className="text-4xl font-display">Custom</span>
                    )}
                    {plan.price.monthly !== null && plan.price.monthly > 0 && (
                      <p className="text-xs text-muted mt-2 font-mono">
                        {isAnnual ? "billed annually" : "billed monthly"}
                      </p>
                    )}
                  </div>

                  {/* Features */}
                  <ul className="space-y-3 mb-10">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3">
                        <Check className="w-4 h-4 text-[#45F0AE] mt-0.5 shrink-0" />
                        <span className="text-sm text-muted">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {/* CTA */}
                  {(() => {
                    const className = `w-full py-4 flex items-center justify-center gap-2 text-sm font-medium transition-all group ${
                      plan.highlight ? "bg-mint text-mint-ink hover:bg-[#6ff5c2]" : "border border-frost/20 text-frost hover:border-frost hover:bg-frost/5"
                    }`;
                    const content = (
                      <>
                        {plan.cta}
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </>
                    );
                    return plan.href.startsWith("/") ? (
                      <Link to={plan.href} className={className}>{content}</Link>
                    ) : (
                      <a href={plan.href} target="_blank" rel="noreferrer" className={className}>{content}</a>
                    );
                  })()}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom note with icons */}
        <div className={`mt-20 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8 pt-12 border-t border-frost/10 transition-all duration-1000 delay-500 ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}>
          <div className="max-w-3xl">
            <h3 className="font-display text-3xl lg:text-4xl">Good for QoreChain, too.</h3>
            <p className="mt-4 text-muted leading-relaxed">
              Every recorded decision is a hybrid-signed QoreChain transaction, and every auditor registers ML-DSA-87 and ML-KEM-1024 keys on chain. As an
              example, 1,000 agents making 100 decisions a day would send 100,000 post-quantum transactions to the network every day.
            </p>
          </div>
          <div className="flex flex-wrap gap-6 text-sm text-muted">
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#45F0AE]" />
              Fees paid in QOR
            </span>
            <span className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[#45F0AE]" />
              Uses the key registries
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
