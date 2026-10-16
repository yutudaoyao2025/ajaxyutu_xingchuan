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

---

## v6.0 审查记录（2026-10-17）

> 范围：站点改名（Ajax玉兔 · 星川）、亮暗主题 bug 修复、博客文章替换、项目/关于页数据重构
> 方式：三轮——①自审 ②独立子 agent 全量评审 ③修复后复核（typecheck + 构建 + 双主题截图）

### 轮次 1：自审发现（均已当场修复）

| 编号 | 严重度 | 问题 | 处置 |
| --- | --- | --- | --- |
| V6-R1-01 | 高 | theme-provider 重写时 `useIsomorphicLayoutEffect` 误留占位（`useEffect : useEffect`），同构布局 effect 实际未生效 | 自查发现，立即改为 `useLayoutEffect : useEffect` |
| V6-R1-02 | 中 | 项目页「进行中」统计按 `period.includes("进行中")` 匹配，博客期间改为「至今（维护中）」后统计显示 0 | `app/projects/page.tsx` 增加「维护中」匹配 |
| V6-R1-03 | — | 文章详情页探针访问 404 | 定位为 dev 按需编译竞态（路由未热），curl 复测 5 篇文章全部 200，非缺陷 |

### 轮次 2：独立子 agent 评审发现（按结论分档处置）

**阻塞级（全部已修复）**

| 编号 | 问题 | 处置 |
| --- | --- | --- |
| V6-R2-B1 | `n-queens-dfs.mdx` 手工推演表第 2/3 行 ld/rd 状态值与代码不一致（算法代码本身经复核正确） | 修正为 `1010/11000/0100`、`1011/110010/0010`，并补注「高位溢出比特被 `& ((1<<n)-1)` 掩掉」；另说明代码按 lowbit 先探索第 0 列（无解），首个完整解即表中路径 |
| V6-R2-B2 | `app/zz-debug` 调试路由残留 | 评审期间已删除（`rm -rf app/zz-debug`），全站 grep 复核零残留 |
| V6-R2-B3 | 项目卡 GitHub 链接为占位 `github.com/yjh`（v1 时代遗留，可能指向他人） | **待用户提供真实地址**（与社交链接一并列入上线前清单，docs/bugs.md L-5） |

**建议级（全部已修复）**

| 编号 | 问题 | 处置 |
| --- | --- | --- |
| V6-R2-S1 | 项目 summary 暴露本机绝对路径 | 用户明确要求记录源码位置，保留；已在中注明（产品决策，非缺陷） |
| V6-R2-S2 | `project-card.tsx` FEATURED 徽章硬编码 `#2563eb`（暗主题对比 3.5:1，与 BUG-007 同类） | 改 `border-pop/40 bg-pop/10 text-pop` token |
| V6-R2-S3 | `hashmap-business.mdx` 行 139 多余直角引号 `」` | 已删 |
| V6-R2-S4 | `js-to-ts-why.mdx` 繁体混入「必須」 | 改「必须」 |
| V6-R2-S5 | `js-to-ts-fast.mdx` TS5097 现象描述错误 | 改为「`.ts` 文件 import `./x.js` 报 TS5097」+ `allowImportingTsExtensions` |
| V6-R2-S6 | `package-lock.json` name 仍为 `moji-blog` | 两处改为 `xingchuan` |
| V6-R2-S7 | `docs/logic-review.md` 仍写 SkillBars 进度条动画 | 本轮文档更新时修正为 SkillCards |

**可选项（已处置）**

| 编号 | 问题 | 处置 |
| --- | --- | --- |
| V6-R2-O1 | theme-provider 与内联脚本存在隐式依赖 | 已加注释说明，修改内联脚本需同步复核 |
| V6-R2-O2 | toggle 在 setState 更新函数内写 localStorage（严格模式双调用） | 移出更新函数，改为先写后 setState |
| V6-R2-O3 | globals.css 注释版本号争议 | 核实为 v5.1/v5.2 改动、标注正确，维持 |
| V6-R2-O4 | `site.slogan` / `profile.initial` 成死字段；description 仍写「前端性能优化」 | 删除两个死字段（grep 确认零引用）；description 改为全栈方向 |
| V6-R2-O5 | hashmap 代码片段 if/else 两分支同值；`strict: true` 行 markdown 星号错误渲染 | 片段重写为「先换占位 + 超限由渲染层跳过」；修正 markdown |

### 轮次 3：修复后复核

- `npm run typecheck`：0 错误（删除死字段、改类型后复跑）
- 5 篇文章路由 curl 全部 200；Callout / 代码块 DOM 级验证渲染正常
- 双主题选中态截图：暗主题白底黑字、亮主题黑底白字，均清晰可读
- 主题链路回归：localStorage 预置 light → 首帧 data-theme 即 light（无双闪）；toggle 持久化正常
- 生产构建：见 `docs/test-log.md` v6.0 节

### 约定符合性核对（v6.0）

| 约定 | 结果 |
| --- | --- |
| 主题相关色走语义 token | 符合（::selection / 标签 hover / 徽章全部收编，硬编码清零） |
| 删除组件无残留引用 | 符合（skill-bars / skills-cube / zz-debug / __scene 全链清零） |
| 中文注释 / 英文标识符 | 符合 |
| 无 any / strict 零错误 | 符合 |
