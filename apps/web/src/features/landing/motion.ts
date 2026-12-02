import type { Variants } from "motion/react";

export const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } }),
};

export const inView = { initial: "hidden", whileInView: "show", viewport: { once: true, margin: "-80px" } } as const;
