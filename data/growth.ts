/**
 * 成长数据：技术栈分组、时间线、近期动态
 * v6.0：技能区去掉熟练度自评，只按方向分组陈列技术栈（用户要求）
 */

export type SkillGroup = { name: string; skills: string[] };

export const skillGroups: SkillGroup[] = [
  {
    name: "前端",
    skills: ["React / Next.js", "TypeScript", "Tailwind CSS", "Vue / UniApp"],
  },
  {
    name: "后端",
    skills: ["Java / Spring Boot", "MySQL", "RESTful API 设计"],
  },
  {
    name: "工程化",
    skills: ["Git / GitHub", "Vite / 构建优化", "设计还原 / Figma"],
  },
  {
    name: "计算机基础",
    skills: ["数据结构与算法", "操作系统", "计算机网络"],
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
    date: "2025.09",
    title: "入学江西水利电力大学",
    description: "数据科学与大数据技术专业，从前端与 uniCloud 开始接触工程开发。",
    tag: "起点",
  },
  {
    date: "2025.10",
    title: "加入 IB 信息协同实验室",
    description: "进入智慧水利江西省重点实验室，从前端学起，第一次经历完整的工程化协作。",
    tag: "成长",
  },
  {
    date: "2026.09",
    title: "转入计科，转向全栈",
    description:
      "大二转入计算机科学与技术专业，从前端转向全栈开发，担任实验室 25 级负责人；立志精通 Java，目标直接就业。",
    tag: "方向",
  },
  {
    date: "2026.09.30",
    title: "构建「星川」",
    description: "用 Next.js 16 重构个人博客，沉淀设计系统与工程化方法论，维护中。",
    tag: "进行中",
  },
];

export const nowList = [
  "推进实验室的 AI 数据分析项目",
  "维护「星川」博客，把笔记持续归档",
  "背八股、刷力扣 Hot 100，为就业做准备",
];
