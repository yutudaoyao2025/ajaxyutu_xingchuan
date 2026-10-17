/**
 * 项目数据
 * v6.1:双语字段用 Localized
 */
import type { Localized } from "@/lib/i18n/config";

export type ProjectLink = { label: string; href: string; icon: "github" | "globe" };
export type ProjectMetric = { value: string; label: Localized };

export type Project = {
  slug: string;
  name: Localized;
  role: Localized;
  period: string;
  summary: Localized;
  highlights: Localized[];
  tech: string[];
  metrics: ProjectMetric[];
  links: ProjectLink[];
  /** 封面渐变（CSS background 值） */
  gradient: string;
  featured: boolean;
};

export const projects: Project[] = [
  {
    slug: "yixun-app",
    name: { zh: "易迅 APP", en: "Yixun APP" },
    role: { zh: "前端负责人 / 全栈协作", en: "Frontend lead / full-stack collaboration" },
    period: "2026.09.05 — 2026.10.09",
    summary: {
      zh: "面向 IB 信息协同实验室成员的通讯录应用，支持成员信息管理、楼中楼讨论、地图定位与邀请码准入。",
      en: "A contact app for members of the IB Information Collaboration Lab: member profiles, nested-thread discussions, map-based location and invite-code access control.",
    },
    highlights: [
      {
        zh: "基于 UniApp + Vue 3 + TypeScript + Pinia 重构，H5 与 Android 双端发布",
        en: "Rebuilt on UniApp + Vue 3 + TypeScript + Pinia, shipped to both H5 and Android",
      },
      {
        zh: "后端 Spring Boot 3 + MySQL 8，完成 100+ 成员数据迁移与权限分级",
        en: "Spring Boot 3 + MySQL 8 backend; migrated 100+ members with tiered permissions",
      },
      {
        zh: "技术模块支持全员发布与楼中楼讨论，荣誉模块由管理员编辑发布",
        en: "Tech module supports all-member publishing with nested-thread discussions; the honors module is admin-curated",
      },
    ],
    tech: ["UniApp", "Vue 3", "TypeScript", "Pinia", "Spring Boot", "MySQL", "高德地图"],
    metrics: [
      { value: "100+", label: { zh: "注册成员", en: "Members" } },
      { value: "2", label: { zh: "发布平台", en: "Platforms" } },
      { value: "6", label: { zh: "核心模块", en: "Core modules" } },
    ],
    links: [{ label: "GitHub", href: "https://github.com/yutudaoyao2025", icon: "github" }],
    gradient: "linear-gradient(135deg, #262626 0%, #0a0a0a 100%)",
    featured: true,
  },
  {
    slug: "xingchuan",
    name: { zh: "星川 · 个人博客", en: "XingChuan · Personal Blog" },
    role: { zh: "独立设计与开发", en: "Solo design & development" },
    period: "2026.09.30 — 至今（维护中）",
    summary: {
      zh: "基于 Next.js 16 的个人博客（域名 ajaxyutu.com），自建设计系统与动效体系，MDX 内容管线，面向多端适配与性能优化实践。",
      en: "A Next.js 16 personal blog (ajaxyutu.com) with a self-built design system, motion system and MDX content pipeline — built for multi-device adaptation and performance practice.",
    },
    highlights: [
      {
        zh: "科技黑 × 白设计系统：色彩 / 字体 / 圆角 / 动效曲线全部令牌化，暗亮双主题零重建切换",
        en: "Tech-black × white design system: colors, type, radii and motion curves fully tokenized; zero-rebuild dark/light theme switching",
      },
      {
        zh: "three.js 命令式「星川 · 知识星系」3D 首屏 + 全屏粒子氛围背景",
        en: "Imperative three.js \"XingChuan · Knowledge Galaxy\" 3D hero plus a full-screen particle ambience",
      },
      {
        zh: "构建期 MDX 编译，目录锚点与阅读时长自动生成；中英双语言系统",
        en: "Build-time MDX compilation with auto TOC anchors and reading time; full Chinese/English bilingual system",
      },
    ],
    tech: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS v4", "MDX", "Framer Motion", "three.js"],
    metrics: [
      { value: "5", label: { zh: "内容页面", en: "Content pages" } },
      { value: "3", label: { zh: "适配断点", en: "Breakpoints" } },
      { value: "100", label: { zh: "Lighthouse 目标", en: "Lighthouse target" } },
    ],
    links: [{ label: "GitHub", href: "https://github.com/yutudaoyao2025", icon: "github" }],
    gradient: "linear-gradient(135deg, #404040 0%, #171717 100%)",
    featured: true,
  },
  {
    slug: "campusnote",
    name: "CampusNote",
    role: { zh: "独立开发", en: "Solo development" },
    period: "2026.09.05 — 2026.10.15",
    summary: {
      zh: "课程笔记与知识管理工具，支持 Markdown 编辑、标签归类与学习进度追踪。",
      en: "A course-notes and knowledge-management tool with Markdown editing, tag organization and study-progress tracking.",
    },
    highlights: [
      { zh: "编辑器支持实时预览与本地草稿自动保存", en: "Live-preview editor with local draft auto-save" },
      { zh: "按课程 / 标签双维度组织笔记，支持全文搜索", en: "Notes organized by course and tag, with full-text search" },
    ],
    tech: ["Vue 3", "TypeScript", "Vite", "Pinia", "IndexedDB"],
    metrics: [
      { value: "20+", label: { zh: "课程笔记", en: "Course notes" } },
      { value: "800+", label: { zh: "累计字数", en: "Total words" } },
    ],
    links: [{ label: "GitHub", href: "https://github.com/yutudaoyao2025", icon: "github" }],
    gradient: "linear-gradient(135deg, #171717 0%, #262626 100%)",
    featured: false,
  },
  {
    slug: "algovision",
    name: { zh: "AlgoVision 算法可视化", en: "AlgoVision Algorithm Visualizer" },
    role: { zh: "独立开发", en: "Solo development" },
    period: "2025.11 — 2026.01",
    summary: {
      zh: "排序与寻路算法的可视化教学工具，用动画把抽象算法步骤变成“看得见的思考”。",
      en: "A visual teaching tool for sorting and pathfinding algorithms — turning abstract steps into visible thinking.",
    },
    highlights: [
      { zh: "可视化冒泡 / 快排 / 归并排序与 A*、Dijkstra 寻路", en: "Bubble / quick / merge sort and A*, Dijkstra pathfinding, visualized" },
      { zh: "支持单步执行、速度调节与自定义数据输入", en: "Step-by-step execution, speed control and custom data input" },
    ],
    tech: ["React", "TypeScript", "Canvas", "Framer Motion"],
    metrics: [
      { value: "7", label: { zh: "算法实现", en: "Algorithms" } },
      { value: "60fps", label: { zh: "动画目标", en: "Animation target" } },
    ],
    links: [{ label: "GitHub", href: "https://github.com/yutudaoyao2025", icon: "github" }],
    gradient: "linear-gradient(135deg, #0a0a0a 0%, #404040 100%)",
    featured: false,
  },
];
