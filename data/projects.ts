/**
 * 项目数据（Mock 数据阶段）
 */
export type ProjectLink = { label: string; href: string; icon: "github" | "globe" };
export type ProjectMetric = { value: string; label: string };

export type Project = {
  slug: string;
  name: string;
  role: string;
  period: string;
  summary: string;
  highlights: string[];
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
    name: "易迅 APP",
    role: "前端负责人 / 全栈协作",
    period: "2026.09.05 — 2026.10.09",
    summary:
      "面向 IB 信息协同实验室成员的通讯录应用，支持成员信息管理、楼中楼讨论、地图定位与邀请码准入。源码位于 C:\\Users\\yJH\\Desktop\\address-book。",
    highlights: [
      "基于 UniApp + Vue 3 + TypeScript + Pinia 重构，H5 与 Android 双端发布",
      "后端 Spring Boot 3 + MySQL 8，完成 30 名成员数据迁移与权限分级",
      "技术模块支持全员发布与楼中楼讨论，荣誉模块由管理员编辑发布",
    ],
    tech: ["UniApp", "Vue 3", "TypeScript", "Pinia", "Spring Boot", "MySQL", "高德地图"],
    metrics: [
      { value: "30+", label: "注册成员" },
      { value: "2", label: "发布平台" },
      { value: "6", label: "核心模块" },
    ],
    links: [{ label: "GitHub", href: "https://github.com/yjh", icon: "github" }],
    gradient: "linear-gradient(135deg, #262626 0%, #0a0a0a 100%)",
    featured: true,
  },
  {
    slug: "xingchuan",
    name: "星川 · 个人博客",
    role: "独立设计与开发",
    period: "2026.09.30 — 至今（维护中）",
    summary:
      "基于 Next.js 16 的个人博客（域名 ajaxyutu.com），自建设计系统与动效体系，MDX 内容管线，面向多端适配与性能优化实践。",
    highlights: [
      "科技黑 × 白设计系统：色彩 / 字体 / 圆角 / 动效曲线全部令牌化，暗亮双主题零重建切换",
      "three.js 命令式「星川 · 知识星系」3D 首屏 + 全屏粒子氛围背景",
      "构建期 MDX 编译，目录锚点与阅读时长自动生成",
    ],
    tech: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS v4", "MDX", "Framer Motion", "three.js"],
    metrics: [
      { value: "5", label: "内容页面" },
      { value: "3", label: "适配断点" },
      { value: "100", label: "Lighthouse 目标" },
    ],
    links: [{ label: "GitHub", href: "https://github.com/yjh", icon: "github" }],
    gradient: "linear-gradient(135deg, #404040 0%, #171717 100%)",
    featured: true,
  },
  {
    slug: "campusnote",
    name: "CampusNote",
    role: "独立开发",
    period: "2026.09.05 — 2026.10.15",
    summary:
      "课程笔记与知识管理工具，支持 Markdown 编辑、标签归类与学习进度追踪。源码位于 D:\\uniapp\\CampusNote。",
    highlights: [
      "编辑器支持实时预览与本地草稿自动保存",
      "按课程 / 标签双维度组织笔记，支持全文搜索",
    ],
    tech: ["Vue 3", "TypeScript", "Vite", "Pinia", "IndexedDB"],
    metrics: [
      { value: "20+", label: "课程笔记" },
      { value: "800+", label: "累计字数" },
    ],
    links: [{ label: "GitHub", href: "https://github.com/yjh", icon: "github" }],
    gradient: "linear-gradient(135deg, #171717 0%, #262626 100%)",
    featured: false,
  },
  {
    slug: "algovision",
    name: "AlgoVision 算法可视化",
    role: "独立开发",
    period: "2025.11 — 2026.01",
    summary: "排序与寻路算法的可视化教学工具，用动画把抽象算法步骤变成“看得见的思考”。",
    highlights: [
      "可视化冒泡 / 快排 / 归并排序与 A*、Dijkstra 寻路",
      "支持单步执行、速度调节与自定义数据输入",
    ],
    tech: ["React", "TypeScript", "Canvas", "Framer Motion"],
    metrics: [
      { value: "7", label: "算法实现" },
      { value: "60fps", label: "动画目标" },
    ],
    links: [{ label: "GitHub", href: "https://github.com/yjh", icon: "github" }],
    gradient: "linear-gradient(135deg, #0a0a0a 0%, #404040 100%)",
    featured: false,
  },
];
