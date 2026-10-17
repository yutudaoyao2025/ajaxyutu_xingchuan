# 星川 · XingChuan Blog

> 把每一天的成长，都写成文档。

一个计算机科学与技术专业大二学生的个人博客（域名 ajaxyutu.com）。用于记录学习与成长历程，同时作为**全栈工程与性能优化的练兵场**。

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

- **设计系统**：科技黑 × 白设计基因（黑白灰阶 + 点缀蓝 #2563EB），全部令牌化于 `app/globals.css` 的 `@theme`
- **多端适配**：移动（< 768px）/ 平板 / 桌面三档断点，移动端全屏抽屉导航，触控友好的交互尺寸
- **博客系统**：MDX 内容管线，构建期编译，自动生成目录锚点与阅读时长
- **代码块增强**：shiki 语法高亮 + 语言标签 + 一键复制
- **动效体系**：Framer Motion 滚动叙事、路由过渡、列表布局动画；CSS 3D 立方体与项目卡倾斜；全部尊重 `prefers-reduced-motion`
- **SEO**：每页独立 metadata、`sitemap.xml`、`robots.txt`、语义化 HTML、无障碍跳转链接
- **中英双系统**：`/[locale]` 路由 + 语言协商（cookie / Accept-Language），UI 与文章内容全双语，hreflang 标注

## 目录结构

```
xingchuan/
├── app/                        # Next.js App Router
│   ├── [locale]/               # 语言路由段（zh / en，proxy 协商，根布局在此）
│   │   ├── layout.tsx          # 根布局（html lang / 字体 / metadata / hreflang）
│   │   ├── template.tsx        # 路由过渡动画
│   │   ├── page.tsx            # 首页
│   │   ├── not-found.tsx       # 404 页（语言从 pathname 推导）
│   │   ├── blog/
│   │   │   ├── page.tsx        # 文章列表（搜索 + 标签筛选）
│   │   │   └── [slug]/page.tsx # 文章详情（MDX 渲染 + TOC + 上下篇）
│   │   ├── projects/page.tsx   # 项目展示
│   │   └── about/page.tsx      # 关于我
│   ├── globals.css             # 设计系统（@theme 令牌 + 组件类 + MDX 排版）
│   ├── icon.png                # 站点图标（favicon，256×256）
│   ├── apple-icon.png          # Apple 主屏图标（180×180）
│   └── sitemap.ts / robots.ts  # SEO（sitemap 含双语全部 URL）
├── proxy.ts                    # 语言协商（cookie > Accept-Language > 默认 zh）
├── components/
│   ├── site-header.tsx         # 导航栏（毛玻璃 + 移动端抽屉 + 语言切换）
│   ├── site-footer.tsx         # 页脚
│   ├── language-switcher.tsx   # 中 / EN 切换器
│   ├── route-warmup.tsx       # 开发态路由预热（按页+悬停意图，见 docs/performance.md）
│   ├── hero.tsx                # 首屏 Hero
│   ├── stats-strip.tsx         # 数据统计（数字滚动动画）
│   ├── post-card.tsx           # 文章卡片（featured / compact 两种变体）
│   ├── tech-marquee.tsx        # 技术栈跑马灯（纯 CSS）
│   ├── timeline.tsx            # 时间线
│   ├── project-card.tsx        # 项目卡片（3D 倾斜）
│   ├── skill-cards.tsx         # 技术栈卡片墙（分组陈列，无熟练度）
│   ├── blog-list.tsx           # 博客列表交互（客户端）
│   ├── reading-progress.tsx    # 阅读进度条
│   ├── toc.tsx                 # 文章目录
│   ├── mdx/                    # MDX 组件（代码块 / 提示框 / 映射表）
│   └── ui/button.tsx           # 按钮组件
├── content/posts/*.mdx         # 博客文章（中文）
├── content/posts/en/*.mdx      # 博客文章（英文）
├── data/                       # 站点 / 个人 / 项目 / 成长（双语字段 Localized）
├── lib/
│   ├── i18n/                   # 中英双系统（config 字典 + Localized 工具）
│   ├── route-warm.ts           # 开发态路由预热策略（按页取数 / 去重 / 意图预热）
│   ├── posts.ts                # MDX 内容管线（按 locale 读取 / 目录 / 阅读时长）
│   ├── mdx.ts                  # MDX 编译选项（rehype 插件）
│   ├── galaxy/                 # three.js 命令式 3D 星系（场景 / 几何 / 着色器 / 色板）
│   └── utils.ts                # cn() 与日期格式化（双语）
└── docs/                       # 设计 / 审查 / 测试 / i18n / 性能文档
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

英文版放 `content/posts/en/` 同名文件（`title` / `excerpt` / `tags` 译英，`date` / `featured` 保持一致）。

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
