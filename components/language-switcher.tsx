"use client";

import { Languages } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { localeNames, locales, swapLocalePath, type Locale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/utils";

const LOCALE_COOKIE = "NEXT_LOCALE";

/** 语言切换按钮：中 / EN 互换，cookie 记忆选择，中间件据此协商 */
export function LanguageSwitcher({ className }: { className?: string }) {
  const params = useParams();
  const router = useRouter();
  const locale = (typeof params.locale === "string" && locales.includes(params.locale as Locale)
    ? params.locale
    : "zh") as Locale;
  const dict = getDictionary(locale);
  const next: Locale = locale === "zh" ? "en" : "zh";

  const switchTo = () => {
    // cookie 持久化(中间件读取),一年有效
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
    router.replace(swapLocalePath(window.location.pathname, next));
  };

  return (
    <button
      type="button"
      onClick={switchTo}
      aria-label={dict.header.switchLang}
      title={dict.header.switchLang}
      className={cn(
        "flex h-9 items-center gap-1.5 rounded-lg border border-line px-2.5 font-mono text-xs text-muted transition-colors hover:border-brand/40 hover:text-brand",
        className,
      )}
    >
      <Languages size={14} />
      {locale === "zh" ? "EN" : "中"}
      <span className="sr-only">{localeNames[next]}</span>
    </button>
  );
}
