"use client";

import { motion, useScroll, useSpring } from "framer-motion";

/** 文章页顶部阅读进度条 */
export function ReadingProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });

  return (
    <motion.div
      className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-[linear-gradient(90deg,var(--color-brand-bright),var(--color-brand-deep))]"
      style={{ scaleX }}
      aria-hidden
    />
  );
}
