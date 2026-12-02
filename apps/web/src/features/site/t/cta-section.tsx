import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { DEMO_LINK } from "../Hero";

export function CtaSection() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.2 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePosition({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <section ref={sectionRef} className="relative py-24 lg:py-32 overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
        <div
          className={`relative border border-frost/20 transition-all duration-1000 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
          onMouseMove={handleMouseMove}
        >
          {/* Spotlight effect */}
          <div 
            className="absolute inset-0 opacity-10 pointer-events-none transition-opacity duration-300"
            style={{
              background: `radial-gradient(600px circle at ${mousePosition.x}% ${mousePosition.y}%, rgba(69,240,174,0.35), transparent 40%)`
            }}
          />
          
          <div className="relative z-10 px-8 lg:px-16 py-16 lg:py-24">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
              {/* Left content */}
              <div className="flex-1">
                <h2 className="text-6xl md:text-7xl lg:text-[72px] font-display tracking-tight mb-8 leading-[0.95]">
                  Give your agent
                  <br />
                  <span className="text-muted">a flight recorder.</span>
                </h2>

                <p className="text-xl text-muted mb-12 leading-relaxed max-w-xl">
                  One package, one call per decision. Your auditors get a trail they can read and no one can rewrite.
                </p>

                <div className="flex flex-col sm:flex-row items-start gap-4">
                  <Link
                    to="/docs"
                    className="group inline-flex h-14 items-center rounded-full bg-mint px-8 text-base font-medium text-mint-ink transition-colors hover:bg-[#6ff5c2]"
                  >
                    Add it to your agent
                    <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <Link
                    to={DEMO_LINK}
                    className="inline-flex h-14 items-center rounded-full border border-frost/20 px-8 text-base transition-colors hover:bg-frost/5"
                  >
                    See a live trail
                  </Link>
                </div>

                <p className="text-sm text-muted mt-8 font-mono">
                  Free on QoreChain testnet · Apache-2.0
                </p>
              </div>

              {/* Right image */}
              <div className="hidden lg:flex items-end justify-center w-[600px] h-[650px] -mr-16">
                <img
                  src="/media/bridge.webp"
                  alt="Two trees joined by glowing arcs"
                  className="w-full h-full object-contain object-bottom"
                />
              </div>
            </div>
          </div>

          {/* Decorative corner */}
          <div className="absolute top-0 right-0 w-32 h-32 border-b border-l border-frost/10" />
          <div className="absolute bottom-0 left-0 w-32 h-32 border-t border-r border-frost/10" />
        </div>
      </div>
    </section>
  );
}
