import { useEffect, useRef, useState } from "react";

const STAGGER = 45;
const DURATION = 500;
const COLORS = ["#45F0AE", "#8FF7CF", "#DCE3EE", "#45F0AE"];

const hexToRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];

function colorAt(position: number) {
  const scaled = position * (COLORS.length - 1);
  const lower = Math.floor(scaled);
  const upper = Math.min(lower + 1, COLORS.length - 1);
  const t = scaled - lower;
  const a = hexToRgb(COLORS[lower]!);
  const b = hexToRgb(COLORS[upper]!);
  return `rgb(${a.map((v, i) => Math.round(v + (b[i]! - v) * t)).join(",")})`;
}

export function BlurWord({ word }: { word: string }) {
  const letters = [...word];
  const [progress, setProgress] = useState<number[]>(() => letters.map(() => 0));
  const [settled, setSettled] = useState(false);
  const frames = useRef<number[]>([]);

  useEffect(() => {
    setProgress(letters.map(() => 0));
    setSettled(false);
    const timers: ReturnType<typeof setTimeout>[] = [];
    letters.forEach((_, i) => {
      timers.push(
        setTimeout(() => {
          const start = performance.now();
          const tick = (now: number) => {
            const p = Math.min((now - start) / DURATION, 1);
            const eased = 1 - Math.pow(1 - p, 3);
            setProgress((prev) => prev.map((v, j) => (j === i ? eased : v)));
            if (p < 1) frames.current.push(requestAnimationFrame(tick));
          };
          frames.current.push(requestAnimationFrame(tick));
        }, i * STAGGER),
      );
    });
    timers.push(setTimeout(() => setSettled(true), STAGGER * letters.length + DURATION + 200));
    return () => {
      timers.forEach(clearTimeout);
      frames.current.forEach(cancelAnimationFrame);
      frames.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [word]);

  return (
    <span aria-label={word} className="inline-block">
      {letters.map((char, i) => (
        <span
          key={`${word}-${i}`}
          aria-hidden
          className="inline-block"
          style={{
            opacity: progress[i] ?? 0,
            filter: `blur(${20 * (1 - (progress[i] ?? 0))}px)`,
            color: settled ? "#45F0AE" : colorAt(i / Math.max(letters.length - 1, 1)),
            transition: "color 0.4s ease",
          }}
        >
          {char}
        </span>
      ))}
    </span>
  );
}
