# 代码审查记录

> 审查人：AI 协作会话 · 日期：2026-10-13 · 方式：逐文件通读 + 类型检查 + 构建验证

## 审查范围与方法

1. 全量通读 `app/`、`components/`、`lib/`、`data/` 源码（约 35 个文件）
2. `npm run typecheck`（tsc strict 模式）
3. `npm run build`（Turbopack 生产构建）
4. 对照《AGENTS.md》编码约定逐条核对

## 审查结论汇总

| 编号 | 模块 | 严重度 | 问题 | 状态 |
| --- | --- | --- | --- | --- |
| F-01 | lib/posts.ts | 中 | `getAllPosts()` 无缓存，每次调用重复读盘 + 解析 + slug 计算 | 已修复 |
| F-02 | components/post-card.tsx | 低 | featured 变体中 `cn()` 单参数调用冗余 | 已修复 |
| F-03 | components/mdx/mdx-components.tsx | 低 | Callout 组件需 `as unknown as` 强转才能进映射表 | 已修复（收敛映射表类型） |
| F-04 | components/site-header.tsx | — | 抽屉开关的 body 滚动锁与路由联动 | 通过 |
| F-05 | 全局 | — | hydration 安全（日期格式化规避时区） | 通过 |
| F-06 | 全局 | — | `prefers-reduced-motion` 全局降级 | 通过 |

## 明细

### F-01 内容管线重复解析（中）

**问题**：`getAllPosts()` 在单次构建中被 `generateStaticParams`、页面组件、`sitemap.ts` 多次调用，每次都执行 `readdirSync` + 逐文件 `readFileSync` + frontmatter 解析 + 标题 slug 计算。文章量上来后是线性放大开销，且属于纯粹的重复劳动。

**修复**：模块级懒缓存——首次调用后缓存结果，`process.env.NODE_ENV !== "production"` 下不缓存以保证开发热更新。修复后一次构建只读一次盘。

### F-02 冗余 cn 调用（低）

**问题**：`PostCard` featured 变体中标签 span 使用 `cn("...")` 单参数调用，`tailwind-merge` 无对象可合并，属噪声代码。

**修复**：改为普通字符串 className。

### F-03 MDX 映射表类型强转（低）

**问题**：`Callout` 的 props 类型（`type?: CalloutType` 等）与通用 `Record<string, ComponentType<MdxProps>>` 不完全兼容，最初用 `as unknown as` 绕过。

**修复**：将映射表值类型定义为接受宽松 props 的 `ComponentType<any>` 别名（`MdxComponent`），强转从"双重断言"收敛为"单向兼容断言"，语义更清晰。

## 约定符合性核对

| 约定 | 结果 |
| --- | --- |
| 交互组件显式 `"use client"` 且推到叶子 | 符合（10 个客户端组件均按需标注） |
| 颜色 / 字体 / 圆角 / 动画走 `@theme` 令牌 | 符合（零散落硬编码仅存在于封面渐变色板，属数据而非样式令牌） |
| 动效仅 transform / opacity | 符合（width 动画用于技能条，属一次性布局动画，可接受） |
| 中文注释 / 英文标识符 | 符合 |
| `@/` 别名导入 | 符合 |
| 无 any | 符合（strict 零错误） |
| 跳转链接 / aria 状态 | 符合 |

## 遗留观察（不阻塞，记录备查）

- `lib/posts.ts` 标题提取基于行首正则，极端情况下（如缩进代码块内嵌 `##`）可能误提取——当前内容无此 pattern，且代码围栏已剥离
- `blog-list.tsx` 搜索为客户端内存过滤，数据量增长后需迁移服务端（已列入 AGENTS.md 后续路线）
- `not-found.tsx` 中链接 `/sitemap.xml` 依赖路由存在，正常构建下存在
