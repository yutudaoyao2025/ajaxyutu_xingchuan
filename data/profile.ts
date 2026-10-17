/**
 * 个人信息
 * 后续接入后端时，将此文件替换为接口数据即可。
 * v6.1:双语字段用 Localized
 */
import type { Localized } from "@/lib/i18n/config";

export const profile = {
  name: "易锦浩",
  role: {
    zh: "计算机科学与技术 · 大二在读",
    en: "B.S. Computer Science · Sophomore",
  } as Localized,
  school: { zh: "江西水利电力大学", en: "Jiangxi University of Water Resources and Electric Power" } as Localized,
  lab: { zh: "IB 信息协同实验室", en: "IB Information Collaboration Lab" } as Localized,
  labRole: { zh: "负责人", en: "Lab lead" } as Localized,
  location: { zh: "江西 · 南昌", en: "Nanchang, Jiangxi" } as Localized,
  email: "2744187983@qq.com",
  tagline: {
    zh: "把每一天的成长，都写成文档。",
    en: "Writing every day of growth into docs.",
  } as Localized,
  intro: {
    zh: "我是易锦浩，江西水利电力大学计算机科学与技术专业大二学生。这个博客记录我学习路上的笔记与踩坑，也记录我对生活的思考。",
    en: "I'm Yi Jinhao, a sophomore in Computer Science at Jiangxi University of Water Resources and Electric Power. This blog documents the notes and pitfalls of my learning journey — and my thoughts on life along the way.",
  } as Localized,
  bio: [
    {
      zh: "刚开始写代码时，我总是追求“跑起来就行”；进入大二、在实验室牵头真实项目之后，我开始明白：代码只是结果，工程化思维才是过程。每一次重构、每一轮评审、每一份文档，都是在为未来的自己铺路。",
      en: "When I started writing code, \"good enough to run\" was my only bar. As a sophomore leading real projects in the lab, I came to understand: code is just the outcome — engineering thinking is the process. Every refactor, every review, every doc is paving the road for my future self.",
    } as Localized,
    {
      zh: "这个博客记录我学习路上的笔记与踩坑，也记录我对设计与性能的思考。我不追求更新频率，只追求每一篇都真正想清楚。",
      en: "This blog documents the notes and pitfalls of my learning journey, along with my thinking on design and performance. I don't chase publishing frequency — every post has to be fully thought through.",
    } as Localized,
  ],
  focus: [
    { zh: "全栈开发", en: "Full-stack" },
    { zh: "Java / Spring Boot", en: "Java / Spring Boot" },
    { zh: "React / Next.js", en: "React / Next.js" },
    { zh: "TypeScript", en: "TypeScript" },
    { zh: "AI 数据分析", en: "AI data analysis" },
  ] as Localized[],
  status: {
    label: { zh: "正在构建", en: "Building" } as Localized,
    detail: "Ajax玉兔 · 星川",
  },
  socials: [
    { label: { zh: "GitHub", en: "GitHub" } as Localized, href: "https://github.com/yutudaoyao2025", icon: "github" as const },
    { label: { zh: "邮箱", en: "Email" } as Localized, href: "mailto:2744187983@qq.com", icon: "mail" as const },
    { label: { zh: "Outlook", en: "Outlook" } as Localized, href: "mailto:ajax_yutu2025@outlook.com", icon: "mail" as const },
  ],
};

export const quickFacts: { label: Localized; value: Localized }[] = [
  { label: { zh: "学校", en: "School" }, value: profile.school },
  { label: { zh: "专业", en: "Major" }, value: { zh: "计算机科学与技术", en: "Computer Science" } },
  { label: { zh: "年级", en: "Year" }, value: { zh: "大二（2025 级）", en: "Sophomore (Class of 2025)" } },
  { label: { zh: "实验室", en: "Lab" }, value: profile.lab },
  { label: { zh: "身份", en: "Role" }, value: { zh: "实验室负责人", en: "Lab lead" } },
  { label: { zh: "坐标", en: "Location" }, value: profile.location },
];
