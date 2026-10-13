# 墨记 · MOJI Blog

> 把每一天的成长，都写成文档。

一个计算机科学与技术专业大二学生的个人博客。用于记录学习与成长历程，同时作为**前端工程化与性能优化的练兵场**。

技术栈：**Next.js 16 + React 19 + TypeScript + Tailwind CSS v4 + MDX + Framer Motion**，部署目标为 Vercel（后续接入数据库后增加全栈能力）。

## 快速开始

```bash
# 安装依赖（Node.js >= 20.9，推荐 22 LTS）
npm install

# 开发（Turbopack）
npm run dev

# 生产构建
npm run build

# 启动生产服务
npm start

# 类型检查
npm run typecheck
```

默认地址：http://localhost:3000

## 功能特性

- **设计系统**：墨蓝设计基因（#0065B9 → #2044AB 渐变 + 品牌蓝 #0D53AF），全部令牌化于 `app/globals.css` 的 `@theme`
- **多端适配**：移动（< 768px）/ 平板 / 桌面三档断点，移动端全屏抽屉导航，触控友好的交互尺寸
- **博客系统**：MDX 内容管线，构建期编译，自动生成目录锚点与阅读时长
- **代码块增强**：shiki 语法高亮 + 语言标签 + 一键复制
- **动效体系**：Framer Motion 滚动叙事、路由过渡、列表布局动画；CSS 3D 立方体与项目卡倾斜；全部尊重 `prefers-reduced-motion`
- **SEO**：每页独立 metadata、`sitemap.xml`、`robots.txt`、语义化 HTML、无障碍跳转链接

## 目录结构

```
moji-blog/
├── app/                        # Next.js App Router
│   ├── layout.tsx              # 根布局（字体 / metadata / 导航 / 页脚）
│   ├── template.tsx            # 路由过渡动画
│   ├── page.tsx                # 首页
│   ├── not-found.tsx           # 404 页
│   ├── globals.css             # 设计系统（@theme 令牌 + 组件类 + MDX 排版）
│   ├── icon.svg                # 站点图标
│   ├── sitemap.ts / robots.ts  # SEO
│   ├── blog/
│   │   ├── page.tsx            # 文章列表（搜索 + 标签筛选）
│   │   └── [slug]/page.tsx     # 文章详情（MDX 渲染 + TOC + 上下篇）
│   ├── projects/page.tsx       # 项目展示
│   └── about/page.tsx          # 关于我
├── components/
│   ├── site-header.tsx         # 导航栏（毛玻璃 + 移动端抽屉）
│   ├── site-footer.tsx         # 页脚
│   ├── hero.tsx                # 首屏 Hero
│   ├── stats-strip.tsx         # 数据统计（数字滚动动画）
│   ├── post-card.tsx           # 文章卡片（featured / compact 两种变体）
│   ├── tech-marquee.tsx        # 技术栈跑马灯（纯 CSS）
│   ├── timeline.tsx            # 时间线
│   ├── project-card.tsx        # 项目卡片（3D 倾斜）
│   ├── skill-bars.tsx          # 技能进度条
│   ├── skills-cube.tsx         # CSS 3D 技能立方体
│   ├── blog-list.tsx           # 博客列表交互（客户端）
│   ├── reading-progress.tsx    # 阅读进度条
│   ├── toc.tsx                 # 文章目录
│   ├── mdx/                    # MDX 组件（代码块 / 提示框 / 映射表）
│   └── ui/button.tsx           # 按钮组件
├── content/posts/*.mdx         # 博客文章（frontmatter + MDX）
├── data/                       # Mock 数据（站点 / 个人 / 项目 / 成长）
├── lib/
│   ├── posts.ts                # MDX 内容管线（读取 / 目录 / 阅读时长）
│   ├── mdx.ts                  # MDX 编译选项（rehype 插件）
│   └── utils.ts                # cn() 与日期格式化
└── docs/                       # 设计 / 审查 / 测试文档
```

## 内容管理

新增一篇文章：在 `content/posts/` 下创建 `.mdx` 文件，frontmatter 支持：

```yaml
---
title: "文章标题"
excerpt: "摘要（用于列表与 SEO description）"
date: "2026-10-13"        # ISO 日期
tags: ["Next.js", "前端"] # 标签
featured: true            # 可选：首页精选
---
```

正文支持标题（自动生成目录）、代码块（自动高亮 + 复制按钮）、提示框：

```mdx
<Callout type="note|tip|warn" title="可选标题">提示内容</Callout>
```

## 数据说明（Mock 阶段）

- `data/` 下的个人、项目、技能、时间线均为 Mock 数据，替换为真实信息即可
- 文章内容在 `content/posts/`，当前为 5 篇示例文章
- 后续接入后端时：将 `data/` 的静态数据替换为 API 请求，文章迁移到数据库 + 对象存储

## 环境变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | 站点完整域名（用于 SEO / sitemap / OG） | `http://localhost:3000` |

部署到 Vercel 时在项目设置中配置为正式域名。

## 文档

- [设计文档](docs/design.md) —— 设计语言、令牌、动效与响应式策略
- [代码审查记录](docs/code-review.md) —— 各模块审查结论
- [业务逻辑审查记录](docs/logic-review.md) —— 数据流与边界场景
- [测试记录](docs/test-log.md) —— 构建 / 路由 / 多端验证
- [BUG 记录](docs/bugs.md) —— 问题清单与修复状态
- [开发规范](AGENTS.md) —— 编码约定与协作流程

## 开源许可

MIT
