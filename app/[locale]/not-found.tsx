"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/config";

/**
 * 404 页。not-found 不接收路由参数,语言从 pathname 推导
 * (middleware 保证所有路径都带 /zh 或 /en 前缀)。
 */
export default function NotFound() {
  const [locale, setLocale] = useState<Locale>("zh");

  useEffect(() => {
    setLocale(window.location.pathname.startsWith("/en") ? "en" : "zh");
  }, []);

  const dict = getDictionary(locale).notFound;

  return (
    <section className="relative flex min-h-[72vh] items-center justify-center overflow-hidden px-6">
      <div className="absolute inset-0 grid-texture" aria-hidden />
      <div className="relative text-center">
        <p className="mono-label text-brand">{dict.label}</p>
        <h1 className="mt-4 font-mono text-6xl font-bold tracking-tight md:text-8xl">404</h1>
        <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-muted">{dict.desc}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/">{dict.home}</ButtonLink>
          <ButtonLink href="/blog" variant="outline">
            {dict.blog}
          </ButtonLink>
        </div>
        <p className="mt-8 font-mono text-xs text-muted">
          <Link href="/sitemap.xml" className="hover:text-brand">
            {dict.sitemap}
          </Link>
        </p>
      </div>
    </section>
  );
}
