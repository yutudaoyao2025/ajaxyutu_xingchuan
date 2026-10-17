"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { Heading } from "@/lib/posts";
import { cn } from "@/lib/utils";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { locales, type Locale } from "@/lib/i18n/config";

/**
 * 文章目录（TOC）
 * IntersectionObserver 追踪当前可视标题，高亮对应条目
 */
export function Toc({ headings }: { headings: Heading[] }) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const params = useParams();
  const locale = (typeof params.locale === "string" && locales.includes(params.locale as Locale)
    ? params.locale
    : "zh") as Locale;
  const dict = getDictionary(locale).post;

  useEffect(() => {
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-88px 0px -70% 0px", threshold: [0, 1] },
    );

    const elements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((element): element is HTMLElement => element !== null);
    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  return (
    <nav aria-label={dict.tocAria} className="hidden xl:block">
      <div className="sticky top-28">
        <p className="mono-label text-muted">{dict.toc}</p>
        <ul className="mt-4 border-l border-line">
          {headings.map((heading) => (
            <li key={heading.id}>
              <a
                href={`#${heading.id}`}
                aria-current={activeId === heading.id ? "location" : undefined}
                className={cn(
                  "-ml-px block border-l-2 py-1.5 text-[13px] leading-snug transition-colors",
                  heading.level === 3 ? "pl-7" : "pl-3.5",
                  activeId === heading.id
                    ? "border-brand font-medium text-brand"
                    : "border-transparent text-muted hover:border-line-strong hover:text-ink",
                )}
              >
                {heading.text}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
