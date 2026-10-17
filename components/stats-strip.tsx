"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { useParams } from "next/navigation";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { locales, type Locale } from "@/lib/i18n/config";

/** 进入视口后从 0 计数到目标值 */
function Counter({ value, suffix }: { value: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 1400;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value]);

  return (
    <span ref={ref} className="font-mono text-3xl font-bold tracking-tight md:text-4xl">
      {display}
      {suffix}
    </span>
  );
}

export function StatsStrip() {
  const params = useParams();
  const locale = (typeof params.locale === "string" && locales.includes(params.locale as Locale)
    ? params.locale
    : "zh") as Locale;
  const dict = getDictionary(locale);
  const stats = dict.stats.items;

  return (
    <section className="border-b border-line" aria-label={dict.stats.aria}>
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-px px-6 md:grid-cols-4">
        {stats.map((item, index) => (
          <div
            key={item.label}
            className={[
              "flex flex-col items-start gap-1 py-8 md:px-8 md:py-10",
              // 移动端两列：第 3、4 项加上边线
              index >= 2 ? "border-t border-line" : "",
              // 桌面端一行四项：第 2、3、4 项加左边线
              "md:border-t-0",
              index >= 1 ? "md:border-l md:border-line" : "",
            ].join(" ")}
          >
            <Counter value={item.value} suffix={item.suffix} />
            <span className="mt-1 text-sm font-medium text-ink-soft">{item.label}</span>
            <span className="font-mono text-[11px] text-muted">{item.desc}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
