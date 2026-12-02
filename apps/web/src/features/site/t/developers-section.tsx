import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";

const features = [
  { title: "TypeScript native", description: "Typed records, typed verifier results, zod-checked input." },
  { title: "Works with any agent", description: "LangChain, the Claude Agent SDK, or your own loop." },
  { title: "No silent failures", description: "If the anchor fails, record() throws." },
  { title: "CLI included", description: "Set up keys, record and verify from the terminal." },
];

export function DevelopersSection() {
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
    <section id="developers" ref={sectionRef} className="relative py-24 lg:py-32 overflow-hidden">

      {/* Image — absolute, bottom-right, behind all content */}
      <div
        className={`absolute bottom-0 right-0 w-[55%] h-[85%] pointer-events-none transition-all duration-1000 delay-300 ${
          isVisible ? "opacity-100" : "opacity-0"
        }`}
      >
        <img
          src="/media/developers.webp"
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover object-left-top"
        />
        {/* Fade left edge */}
        <div className="absolute inset-0 bg-gradient-to-r from-midnight via-midnight/60 to-transparent" />
        {/* Fade top edge */}
        <div className="absolute inset-0 bg-gradient-to-b from-midnight via-transparent to-transparent" />
      </div>

      {/* All text content sits on top */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-12">
        {/* Header — Full width */}
        <div
          className={`mb-16 transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <span className="inline-flex items-center gap-3 text-sm font-mono text-muted mb-6">
            <span className="w-8 h-px bg-frost/30" />
            Developers
          </span>
          <h2 className="text-6xl md:text-7xl lg:text-[128px] font-display tracking-tight leading-[0.9]">
            One call.
            <br />
            <span className="text-muted">Full evidence.</span>
          </h2>
        </div>

        {/* Description + Features — left half only */}
        <div
          className={`lg:max-w-[50%] transition-all duration-700 delay-100 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <p className="text-xl text-muted mb-12 leading-relaxed max-w-md">
            Add the recorder to your agent and call record() after each action. Blackbox handles the encryption, storage and anchoring.
          </p>
          <div className="grid grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className={`transition-all duration-500 ${
                  isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                }`}
                style={{ transitionDelay: `${index * 50 + 200}ms` }}
              >
                <h3 className="font-medium mb-1">{feature.title}</h3>
                <p className="text-sm text-muted">{feature.description}</p>
              </div>
            ))}
          </div>
          <pre className="mt-12 overflow-x-auto rounded-lg border border-frost/10 bg-ink/80 p-6 font-mono text-[13px] leading-relaxed backdrop-blur">
            <code>
              <span className="text-[#c792ea]">await</span> recorder.<span className="text-mint">record</span>({"{"}
              {"\n  "}intent: <span className="text-[#f5c26b]">"Pay the December hosting invoice"</span>,
              {"\n  "}reasoning: <span className="text-[#f5c26b]">"Balance 10.3 QOR keeps the 5 QOR reserve."</span>,
              {"\n  "}action: {"{"} type: <span className="text-[#f5c26b]">"transfer"</span>, txHash {"}"},
              {"\n"}{"}"});
            </code>
          </pre>
          <Link to="/docs" className="mt-8 inline-flex items-center gap-2 font-mono text-sm text-mint hover:underline">
            Read the docs →
          </Link>
        </div>
      </div>
    </section>
  );
}
