/**
 * 站点全局配置
 * 部署上线时通过环境变量 NEXT_PUBLIC_SITE_URL 覆盖域名
 */
export const site = {
  /** 站名（中文） */
  name: "Ajax玉兔",
  /** 站名（英文标识，用于等宽字体展示） */
  nameEn: "AJAX",
  /** 空间名：银河(星) × 水利之根(川)，对外署名「Ajax玉兔 · 星川」，域名 ajaxyutu.com */
  space: "星川",
  description:
    "易锦浩的个人博客。就读于江西水利电力大学计算机科学与技术专业，智慧水利江西省重点实验室 · IB 信息协同实验室负责人，全栈方向（Java 后端）。这里记录学习笔记、工程实践与性能优化的思考。",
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
    { label: "首页", href: "/" },
    { label: "博客", href: "/blog" },
    { label: "项目", href: "/projects" },
    { label: "关于", href: "/about" },
  ],
} as const;
