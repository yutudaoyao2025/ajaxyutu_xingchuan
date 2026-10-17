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
  /* v6.2：关于页 PROFILE 区（含 bio 与 focus）按用户要求整块删除，
     原文保留在 git 历史（v6.1 及更早）中，需要时可取回 */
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
