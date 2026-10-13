/**
 * 成长数据：技能熟练度、时间线、近期动态（Mock 数据）
 */
export type Skill = { name: string; level: number };
export type SkillGroup = { name: string; skills: Skill[] };

export const skillGroups: SkillGroup[] = [
  {
    name: "前端",
    skills: [
      { name: "React / Next.js", level: 82 },
      { name: "TypeScript", level: 78 },
      { name: "Tailwind CSS", level: 85 },
      { name: "Vue / UniApp", level: 74 },
    ],
  },
  {
    name: "后端",
    skills: [
      { name: "Java / Spring Boot", level: 68 },
      { name: "MySQL", level: 64 },
      { name: "RESTful API 设计", level: 70 },
    ],
  },
  {
    name: "工程化",
    skills: [
      { name: "Git / GitHub", level: 84 },
      { name: "Vite / 构建优化", level: 72 },
      { name: "设计还原 / Figma", level: 68 },
    ],
  },
  {
    name: "计算机基础",
    skills: [
      { name: "数据结构与算法", level: 76 },
      { name: "操作系统", level: 66 },
      { name: "计算机网络", level: 62 },
    ],
  },
];

export type TimelineItem = {
  date: string;
  title: string;
  description: string;
  tag: string;
};

export const timeline: TimelineItem[] = [
  {
    date: "2024.09",
    title: "入学南昌理工学院",
    description: "计算机科学与技术专业，从 C 语言开始系统学习编程。",
    tag: "起点",
  },
  {
    date: "2025.03",
    title: "加入 IB 信息协同实验室",
    description: "参与易迅 APP 开发，第一次经历完整的工程化协作流程。",
    tag: "成长",
  },
  {
    date: "2025.09",
    title: "确定前端方向",
    description: "深入 React / Next.js 生态，开始系统做设计还原与性能优化。",
    tag: "方向",
  },
  {
    date: "2026.10",
    title: "构建「墨记」",
    description: "用 Next.js 16 重构个人博客，沉淀设计系统与工程化方法论。",
    tag: "进行中",
  },
];

export const nowList = [
  "学习：Next.js 16 服务端组件与缓存策略",
  "阅读：《深入理解计算机系统》第 3 版",
  "构建：墨记 v2 动效体系与暗色模式",
];
