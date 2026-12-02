import { useEffect, useRef, useState, type ReactNode } from "react";

export function useInView<T extends Element>(threshold = 0.15) {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") return setVisible(true);
    const observer = new IntersectionObserver(([entry]) => entry?.isIntersecting && setVisible(true), { threshold });
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);
  return { ref, visible };
}

export const reveal = (visible: boolean, delay = 0) => ({
  className: `transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}`,
  style: { transitionDelay: `${delay}ms` },
});

export function Kicker({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 font-mono text-sm text-muted ${className}`}>
      <span className="h-px w-12 bg-frost/30" />
      {children}
    </span>
  );
}

export const Container = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`mx-auto max-w-[1400px] px-6 lg:px-12 ${className}`}>{children}</div>
);

export const display = "font-display tracking-tight";
