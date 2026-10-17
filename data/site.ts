/**
 * 站点全局配置
 * 部署上线时通过环境变量 NEXT_PUBLIC_SITE_URL 覆盖域名
 * v6.1:双语字段用 Localized(字符串或 { zh, en })
 */
import type { Localized } from "@/lib/i18n/config";

/**
 * 规范化站点地址
 *
 * 部署时NEXT_PUBLIC_SITE_URL 极易漏写协议头（填成 "example.vercel.app"），
 * 而 metadataBase 需要一个绝对 URL，否则 new URL() 抛 ERR_INVALID_URL
 * 直接让整站预渲染失败。这里做三层兜底：
 *   1. 空值 → 回落到本地开发地址
 *   2. 缺协议 → 按生产/开发补https/http
 *   3. 补完仍非法 → 回落本地开发地址（宁可SEO 指 localhost，也不能构建崩）
 */
function resolveSiteUrl(raw: string | undefined): string {
  const fallback = "http://localhost:3000";
  const value = (raw ?? "").trim();
  if (!value) return fallback;

  // 显式带协议则原样使用
  if (/^https?:\/\//i.test(value)) return value;

  // localhost /127.0.0.1 等本地地址用 http，其余默认 https
  const protocol = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(value) ? "http" : "https";
  const candidate = `${protocol}://${value}`;

  try {
    return new URL(candidate).toString().replace(/\/$/, "");
  } catch {
    // 环境变量填了无法解析的内容时保底，绝不让构建因 SEO 配置而崩
    console.warn(
      `[site] NEXT_PUBLIC_SITE_URL="${value}" 不是合法 URL，已回落到 ${fallback}`,
    );
    return fallback;
  }
}

export const site = {
  /** 站名（中文，两语言相同） */
  name: "Ajax玉兔",
  /** 站名（英文标识，用于等宽字体展示） */
  nameEn: "AJAX",
  /** 空间名：银河(星) × 水利之根(川)，对外署名「Ajax玉兔 · 星川」，域名 ajaxyutu.com */
  space: "星川",
  description: {
    zh: "易锦浩的个人博客。就读于江西水利电力大学计算机科学与技术专业，智慧水利江西省重点实验室 · IB 信息协同实验室负责人，全栈方向（Java 后端）。这里记录学习笔记、工程实践与性能优化的思考。",
    en: "Personal blog of Yi Jinhao — sophomore in Computer Science at Jiangxi University of Water Resources and Electric Power, lead of the IB Information Collaboration Lab. Full-stack, Java-leaning. Notes, engineering practice and performance thinking, written in public.",
  },
  url: resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
  author: "易锦浩",
  keywords: [
    "个人博客",
    "前端开发",
    "Next.js",
    "React",
    "TypeScript",
    "Tailwind CSS",
    "MDX",
    "性能优化",
    "计算机科学与技术",
  ],
  nav: [
    { label: { zh: "首页", en: "Home" } as Localized, href: "/" },
    { label: { zh: "博客", en: "Blog" } as Localized, href: "/blog" },
    { label: { zh: "项目", en: "Projects" } as Localized, href: "/projects" },
    { label: { zh: "关于", en: "About" } as Localized, href: "/about" },
  ],
} as const;
