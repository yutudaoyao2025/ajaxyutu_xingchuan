"use client";

import { useParams } from "next/navigation";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { locales, type Locale } from "@/lib/i18n/config";

const techStack = [
  "Next.js 16",
  "React 19",
  "TypeScript",
  "Tailwind CSS v4",
  "MDX",
  "Framer Motion",
  "Node.js",
  "MySQL 8",
  "Spring Boot",
  "Git",
  "Vite",
  "Figma",
  "高德地图 API",
  "UniApp",
  "Pinia",
];

/**
 * 技术栈无限滚动跑马灯（纯 CSS 动画，无 JS 运行时开销）
 * 两组相同内容首尾相接，translateX(-50%) 实现无缝循环
 */
export function TechMarquee() {
  const params = useParams();
  const locale = (typeof params.locale === "string" && locales.includes(params.locale as Locale)
    ? params.locale
    : "zh") as Locale;
  const dict = getDictionary(locale);

  return (
    <section
      className="overflow-hidden border-y border-line py-6 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
      aria-label={dict.tech.aria}
    >
      <div className="flex w-max animate-marquee">
        {[0, 1].map((groupIndex) => (
          <div
            key={groupIndex}
            className="flex shrink-0 items-center gap-10 pr-10"
            aria-hidden={groupIndex === 1}
          >
            {techStack.map((tech) => (
              <span key={tech} className="flex items-center gap-10">
                <span className="whitespace-nowrap font-mono text-sm text-muted transition-colors hover:text-brand">
                  {tech}
                </span>
                <span className="h-1 w-1 shrink-0 rounded-full bg-line-strong" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
