/**
 * 个人信息
 * 后续接入后端时，将此文件替换为接口数据即可。
 * 社交链接为占位，上线前替换为真实地址。
 */
export const profile = {
  name: "易锦浩",
  role: "计算机科学与技术 · 大二在读",
  school: "江西水利电力大学",
  lab: "IB 信息协同实验室",
  labRole: "负责人",
  location: "江西 · 南昌",
  email: "yijinhao@ajax.dev",
  tagline: "把每一天的成长，都写成文档。",
  intro:
    "我是易锦浩，江西水利电力大学计算机科学与技术专业大二学生（大一就读于数据科学与大数据技术专业），智慧水利江西省重点实验室 · IB 信息协同实验室负责人。喜欢把零散的知识整理成体系，用工程化的方式解决问题。这个博客既是我的第二大脑，也是我的练兵场。",
  bio: [
    "刚开始写代码时，我总是追求“跑起来就行”；进入大二、在实验室牵头真实项目之后，我开始明白：代码只是结果，工程化思维才是过程。每一次重构、每一轮评审、每一份文档，都是在为未来的自己铺路。",
    "这个博客记录我学习路上的笔记与踩坑，也记录我对设计与性能的思考。我不追求更新频率，只追求每一篇都真正想清楚。",
  ],
  focus: ["全栈开发", "Java / Spring Boot", "React / Next.js", "TypeScript", "AI 数据分析"],
  status: {
    label: "正在构建",
    detail: "Ajax玉兔 · 星川",
  },
  socials: [
    { label: "GitHub", href: "https://github.com/yjh", icon: "github" as const },
    { label: "邮箱", href: "mailto:yijinhao@ajax.dev", icon: "mail" as const },
    { label: "哔哩哔哩", href: "https://space.bilibili.com/", icon: "video" as const },
  ],
};

export const quickFacts = [
  { label: "学校", value: profile.school },
  { label: "专业", value: "计算机科学与技术" },
  { label: "年级", value: "大二（2025 级）" },
  { label: "实验室", value: profile.lab },
  { label: "身份", value: "实验室负责人" },
  { label: "坐标", value: profile.location },
];
