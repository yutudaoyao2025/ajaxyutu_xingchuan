/**
 * 中英双语言系统（v6.1）
 * - 路由驱动:app/[locale] 段,locale ∈ {zh, en},默认 zh
 * - middleware 按 Accept-Language + NEXT_LOCALE cookie 协商,首次访问 / 重定向到带语言前缀的路径
 * - UI 文案走字典(lib/i18n/dictionaries);数据层(data/*)用 Localized 联合类型承载双语
 * - 文章内容:content/posts/*.mdx 为中文,content/posts/en/*.mdx 为英文,lib/posts.ts 按 locale 读取
 */

export const locales = ["zh", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "zh";

/** 语言展示名（切换器等处使用） */
export const localeNames: Record<Locale, string> = {
  zh: "中文",
  en: "English",
};

/** html lang 属性值 */
export const htmlLang: Record<Locale, string> = {
  zh: "zh-CN",
  en: "en",
};

/** 双语值:纯字符串(两语言相同,如品牌名)或 { zh, en } 对象 */
export type Localized = string | { zh: string; en: string };

/** 按 locale 取双语字段 */
export function pick(locale: Locale, value: Localized): string {
  return typeof value === "string" ? value : value[locale];
}

/** 路径是否已带语言前缀 */
export function pathnameHasLocale(pathname: string): boolean {
  return locales.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
}

/** 去掉路径中的语言前缀(导航高亮等场景用) */
export function stripLocalePrefix(pathname: string): string {
  const m = /^\/[a-z]{2}(?=\/|$)/.exec(pathname);
  return m ? pathname.slice(m[0].length) || "/" : pathname;
}

/** 把路径切换到另一语言(保持其余部分不变) */
export function swapLocalePath(pathname: string, next: Locale): string {
  const stripped = stripLocalePrefix(pathname);
  return `/${next}${stripped === "/" ? "" : stripped}`;
}
