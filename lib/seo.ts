/**
 * SEO 助手：按页面生成 canonical 与 hreflang（v6.1）
 * 注意：canonical 必须指向「当前语言的当前页」，不能只指向语言根，
 * 否则内页会被搜索引擎判为与语言根重复而放弃收录。
 */
import { site } from "@/data/site";
import type { Locale } from "@/lib/i18n/config";

/**
 * @param locale 当前语言
 * @param suffix 页面路径（不含语言前缀），首页传 ""
 */
export function pageAlternates(locale: Locale, suffix = "") {
  const zhUrl = `${site.url}/zh${suffix}`;
  const enUrl = `${site.url}/en${suffix}`;
  return {
    canonical: locale === "en" ? enUrl : zhUrl,
    languages: {
      "zh-CN": zhUrl,
      en: enUrl,
      "x-default": zhUrl,
    },
  };
}