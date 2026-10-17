/**
 * 成长数据：技术栈分组、时间线、文章推荐
 * v6.0：技能区去掉熟练度自评，只按方向分组陈列技术栈（用户要求）
 * v6.1：双语字段用 Localized
 */
import type { Localized } from "@/lib/i18n/config";

export type SkillGroup = { name: Localized; skills: string[] };

export const skillGroups: SkillGroup[] = [
  {
    name: { zh: "前端", en: "Frontend" },
    skills: ["React / Next.js", "TypeScript", "Tailwind CSS", "Vue / UniApp"],
  },
  {
    name: { zh: "后端", en: "Backend" },
    skills: ["Java / Spring Boot", "MySQL", "RESTful API design"],
  },
  {
    name: { zh: "工程化", en: "Engineering" },
    skills: ["Git / GitHub", "Vite / build tuning", "Figma / design handoff"],
  },
  {
    name: { zh: "计算机基础", en: "CS fundamentals" },
    skills: ["Data structures & algorithms", "Operating systems", "Computer networks"],
  },
];

export type TimelineItem = {
  date: string;
  title: Localized;
  description: Localized;
  tag: Localized;
};

export const timeline: TimelineItem[] = [
  {
    date: "2025.09",
    title: { zh: "入学江西水利电力大学", en: "Enrolled at JXUWRE" },
    description: {
      zh: "数据科学与大数据技术专业，从前端与 uniCloud 开始接触工程开发。",
      en: "Data Science & Big Data Technology major; first touched engineering through frontend and uniCloud.",
    },
    tag: { zh: "起点", en: "Origin" },
  },
  {
    date: "2025.10",
    title: { zh: "加入 IB 信息协同实验室", en: "Joined the IB Lab" },
    description: {
      zh: "进入智慧水利江西省重点实验室，从前端学起，第一次经历完整的工程化协作。",
      en: "Entered the Smart Water Conservancy Key Lab of Jiangxi; started from frontend and first experienced full engineering collaboration.",
    },
    tag: { zh: "成长", en: "Growth" },
  },
  {
    date: "2026.09",
    title: { zh: "转入计科，转向全栈", en: "Transferred to CS, pivoted to full-stack" },
    description: {
      zh: "大二转入计算机科学与技术专业，从前端转向全栈开发，担任实验室 25 级负责人；立志精通 Java，目标直接就业。",
      en: "Transferred to Computer Science as a sophomore and pivoted from frontend to full-stack; now leading the lab's class-of-2025 cohort. Aiming for Java mastery and direct employment.",
    },
    tag: { zh: "方向", en: "Direction" },
  },
  {
    date: "2026.09.30",
    title: { zh: "构建「星川」", en: "Building XingChuan" },
    description: {
      zh: "用 Next.js 16 重构个人博客，沉淀设计系统与工程化方法论，维护中。",
      en: "Rebuilt the personal blog on Next.js 16, distilling a design system and engineering methodology. Ongoing.",
    },
    tag: { zh: "进行中", en: "Ongoing" },
  },
];

/** 文章推荐（关于页 READING 区，v6.1 取代原「最近在做」） */
export const readingList: { title: Localized; author: Localized }[] = [
  { title: { zh: "忆秦娥 · 娄山关", en: "Qinyuan Yuan · Loushan Pass" }, author: { zh: "毛泽东", en: "Mao Zedong" } },
  { title: { zh: "七律 · 人民解放军占领南京", en: "Qi Lü · The PLA Captures Nanjing" }, author: { zh: "毛泽东", en: "Mao Zedong" } },
  { title: { zh: "浪淘沙 · 北戴河", en: "Langtaosha · Beidaihe" }, author: { zh: "毛泽东", en: "Mao Zedong" } },
  { title: { zh: "到韶山", en: "At Shaoshan" }, author: { zh: "毛泽东", en: "Mao Zedong" } },
  { title: { zh: "卜算子 · 咏梅", en: "Busuanzi · Ode to the Plum Blossom" }, author: { zh: "毛泽东", en: "Mao Zedong" } },
  { title: { zh: "满江红", en: "Man Jiang Hong" }, author: { zh: "毛泽东", en: "Mao Zedong" } },
  { title: { zh: "清平乐 · 六盘山", en: "Qingping Yue · Mount Liupan" }, author: { zh: "毛泽东", en: "Mao Zedong" } },
  { title: { zh: "清平乐 · 会昌", en: "Qingping Yue · Huichang" }, author: { zh: "毛泽东", en: "Mao Zedong" } },
  { title: { zh: "十六字令三首", en: "Shiliuzi Ling · Three Poems" }, author: { zh: "毛泽东", en: "Mao Zedong" } },
];
