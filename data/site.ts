/**
 * 站点全局配置
 * 部署上线时通过环境变量 NEXT_PUBLIC_SITE_URL 覆盖域名
 * v6.1:双语字段用 Localized(字符串或 { zh, en })
 */
import type { Localized } from "@/lib/i18n/config";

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
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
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
