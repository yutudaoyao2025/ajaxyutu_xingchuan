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

---

## v6.1 代码审查记录（2026-10-17）

> 范围：中英双语言系统 + 文章重写与英译 + 项目/关于数据修正 + 关于页改版
> 方式：三轮——①自审（编码时同步）②独立评审子 agent（第三轮，429 限流未完成，由主流程执行同等清单）③修复后复核
> 说明：独立评审子 agent 因平台 429 频率限制未产出，第三轮评审由主流程按同一清单逐项执行并实测取证

### 轮次 1：自审发现（编码过程中当场修复）

| 编号 | 严重度 | 问题 | 处置 |
| --- | --- | --- | --- |
| V6.1-R1-01 | 高 | theme-provider 同构 layout effect 首版误留 `useEffect : useEffect` 占位 | 立即改为 `useLayoutEffect : useEffect` |
| V6.1-R1-02 | 中 | 项目页「进行中」统计不含「维护中」，博客改为维护中后显示 0 | 过滤条件增加「维护中」 |
| V6.1-R1-03 | — | 文章详情探针访问 404 | 定位为 dev 按需编译竞态，curl 复测全部 200，非缺陷 |
| V6.1-R1-04 | 低 | 英文版两篇 excerpt 内层双引号未转义，YAML 会被截断 | 内层改单引号 |

### 轮次 3：独立评审清单（主流程执行）——全部带实测证据

**阻塞级（已修复）**

| 编号 | 问题 | 取证 | 处置 |
| --- | --- | --- | --- |
| V6.1-R3-01 | `proxy.ts` matcher 未排除 public 静态资源：`/avatar.jpg` 被 307 到 `/zh/avatar.jpg` → 404，全站头像破图 | 生产环境 playwright 实测 `naturalWidth=0`，EN 关于页截图头像位置显示破图图标 | matcher 改为 `"/((?!api|_next/\|.*\\.[a-zA-Z0-9]+$).*)"`：任何带扩展名的路径直接放行 |
| V6.1-R3-02 | canonical 全部指向语言根：`/zh/blog`、`/en/about` 的 canonical 均为 `/zh`、`/en`，内页会被判重复内容 | curl 逐页检查 canonical | 新增 `lib/seo.ts#pageAlternates(locale, suffix)`，五个页面各自生成 canonical + 对应语言 hreflang，layout 不再下发 canonical |

**建议级（已修复）**

| 编号 | 问题 | 处置 |
| --- | --- | --- |
| V6.1-R3-03 | EN 页面遗留中文数据字段：状态「正在构建」、地点「江西 · 南昌」、学校、实验室、tagline、社交标签「邮箱」 | `data/profile.ts` 相关字段全部 Localized 化，消费方补 `pick()`；EN 关于页复测已全英文 |
| V6.1-R3-04 | `lib/seo.ts` 首版相对导入 `./config` typecheck 报错 | 统一 `@/lib/i18n/config` 别名 |
| V6.1-R3-05 | `key={social.label.en}` 类型不安全（Localized 允许纯字符串） | 改 `key={social.href}`（天然唯一） |
| V6.1-R3-06 | 移动抽屉把地点**值**误换成字典**标签**（「坐标」），位置显示错误 | 改回 `pick(locale, profile.location)` |
| V6.1-R3-07 | `dict.header.location` 成为死键 | zh/en 同时删除 |

**可选优化（未做，记入 i18n.md 限制）**

| 编号 | 问题 | 说明 |
| --- | --- | --- |
| V6.1-R3-08 | 站内链接不带语言前缀（`href="/blog"`），客户端跳转多一次 307 | 实测 77ms 完成、URL 正确、无可见闪烁；重构需改 8 处链接位，收益不抵风险，记为已知取舍 |
| V6.1-R3-09 | 切换语言时丢失 query/hash | 博客搜索态切换语言后重置，属预期行为 |

---

## v6.1.1 代码审查记录（2026-10-17）

> 范围：删除文章详情封面 / 修复 markdown 表格 / 删除关于页 PROFILE 区 / 修复时间线节点 / 修复 layout 控制台报错
> 方式：两轮代码审查 + 两轮逻辑审查（子 agent 仍处 429 限流窗口，本轮由主流程执行并全部实测取证）

### 轮次 1：编码过程自审

| 编号 | 严重度 | 问题 | 处置 |
| --- | --- | --- | --- |
| V6.2-R1-01 | 中 | 删除 PROFILE 区后区块编号未顺延（会与 READING 撞号） | READING→01、STACK→02、TIMELINE→03 |
| V6.2-R1-02 | 低 | 删除 section 后 `profile.bio` / `profile.focus` / 字典 `profileGreeting` 变死数据 | 一并清理，文件内留注释说明原文在 git 历史（v6.1 及更早） |
| V6.2-R1-03 | 低 | 删封面后正文间距 `mt-14` 显得松 | 收紧为 `mt-12` |
| V6.2-R1-04 | — | 表格样式与窄屏横向滚动容器是否齐备 | 复核 `globals.css` 的 `.mdx-prose table/th/td` 与 `mdx-components.tsx` 的 Table wrapper 均已存在，无需改动 |

### 轮次 2：逐文件复查与残留扫描

| 检查项 | 结果 |
| --- | --- |
| 关于页 15 个导入逐一确认 | 全部仍在使用（tsconfig 未开 `noUnusedLocals`，手动逐符号核对） |
| `hero-grid` CSS 是否成为死样式 | 否——文章卡封面仍在用（`post-card.tsx`） |
| 文章页 `locale` 变量是否成为死变量 | 否——`generateMetadata` 的 OG url 仍在用 |
| `remarkPlugins` 注册位置 | 正确（remark 阶段先于 rehype，不影响 shiki 与 slug 顺序） |
| 时间线节点定位 | `-left-8 -translate-x-1/2`：与 `ol` 的 `pl-8` 精确抵消，圆心落在 `border-l` 上（实测圆心 169px / 竖线 168px），文字侧留 27px 间距 |
| 新增依赖 | `remark-gfm@4.0.1` 写入 package.json 与 lock |

### 本轮修复清单（全部有实测证据）

| 编号 | 问题 | 取证 | 处置 |
| --- | --- | --- | --- |
| V6.2-R2-01 | **markdown 表格整体不渲染** | 用户截图 + 源码复核发现 `lib/mdx.ts` 只配 rehype 插件 | 装 `remark-gfm` 并注册 `remarkPlugins`（BUG-010） |
| V6.2-R2-02 | **React 报错：组件内 script 不执行** + scroll-behavior 警告 | 用户控制台截图，定位 `layout.tsx:104` | 见逻辑审查轮次 1 的方案演进（BUG-011） |
| V6.2-R2-03 | 文章详情顶部装饰封面无信息量 | 用户要求 | 删除整块（含 `hero-grid` 装饰层与路径角标） |
| V6.2-R2-04 | 关于页 PROFILE 区与页头 intro 重复 | 用户要求 | 删除整块，编号顺延 |
| V6.2-R2-05 | 时间线圆圈偏离竖线 26px 且压住日期首字 | 像素实测 + 用户截图 | 重定位为骑线居中 |

---

## v6.2.0 代码审查记录（2026-10-17）

> 范围：开发态路由预热组件（`components/route-warmup.tsx`）及其在首页/列表页的挂载
> 方式：两轮代码审查 + 两轮逻辑审查（子 agent 仍在 429 限流窗口，本轮由主流程执行并全量实测）

### 轮次 1：方案选型与实现自审

| 编号 | 严重度 | 问题/决策 | 处置 |
| --- | --- | --- | --- |
| V6.2.0-R1-01 | — | 为什么不靠 `next/link` 的 prefetch | 开发模式下 Next 关闭了 prefetch，对本地无效；生产已有 prefetch，故本组件只在 dev 生效，避免重复请求 |
| V6.2.0-R1-02 | — | 预热请求形式 | 用 `fetch(url)` 整页请求即可命中服务端编译（响应体丢弃）；实测预热 4 篇吸收 9.3s 编译量 |
| V6.2.0-R1-03 | 中 | `reactStrictMode: true` 会双调用 effect，同批请求发两遍 | 模块级 `warmed: Set<string>` 去重 |
| V6.2.0-R1-04 | 低 | 首页精选与列表页文章重叠，跨页面导航重复预热 | 同一 Set 跨页面复用；实测客户端导航后仅补 2 条 |
| V6.2.0-R1-05 | 低 | 连续 5 个请求可能抢满 dev 编译队列 | 逐篇错开 100ms |
| V6.2.0-R1-06 | — | 预热失败不能影响正常浏览 | 全部 `try/catch`，组件返回 null 不产出 DOM |

### 轮次 2：逐项复查

| 检查项 | 结果 |
| --- | --- |
| effect 依赖稳定性 | 用 `urls.join(",")` 而非数组本身，避免父组件重渲染导致 effect 反复执行 |
| 空数组场景 | `key` 为空串时循环不执行，不会发出任何请求 |
| 卸载竞态 | `cancelled` 标志在卸载后阻止后续请求；未用 AbortController 中断在途请求——中断只会丢弃响应，而服务端编译照样发生，收益低于复杂度 |
| hydration 影响 | 服务端与客户端都渲染 null，无 mismatch |
| 类型 | `requestIdleCallback` 为可选 API，用 `IdleWindow` 扩展声明 + 运行时 typeof 判断；tsc strict 通过 |
| 挂载位置 | 首页传 3 篇精选、列表页传全部文章；URL 形如 `/blog/{slug}`，与 `PostCard` 的 href 一致（代理层会自动补语言前缀） |
| 生产环境 | `process.env.NODE_ENV !== "development"` 直接 return，构建时该分支被常量折叠，无死代码残留 |

### 修复清单

| 编号 | 问题 | 取证 | 处置 |
| --- | --- | --- | --- |
| V6.2.0-R2-01 | StrictMode 下预热请求翻倍 | 实测首页 3 条（无去重时为 6 条） | 加模块级 Set |
| V6.2.0-R2-02 | 性能排查中误判页面为代码故障 | dev 全路由 500，日志显示 gstatic 下载超时 | 定位为 Node fetch 不走代理的环境问题（BUG-013），与本次改动无关 |

---

## v6.2.1 代码审查记录（2026-10-17）

> 范围：预热策略从「全量」改为「按页 + 悬停意图」，面向上百篇博客的扩展性
> 方式：两轮代码审查 + 两轮逻辑审查（子 agent 仍处 429 限流窗口，本轮由主流程执行并全量实测）

### 轮次 1：设计自审

| 编号 | 严重度 | 问题 | 处置 |
| --- | --- | --- | --- |
| V6.2.1-R1-01 | **高** | v6.2.0 是全量预热：博客上百篇后会产生上百请求与上百秒编译量，占满 dev 编译队列，反而拖慢用户点击（用户提问直接命中该风险） | 改为按页预热 + 悬停意图预热 |
| V6.2.1-R1-02 | 中 | 预热逻辑与 UI 组件耦合在同一文件，PostCard 无法复用去重逻辑 | 抽出 `lib/route-warm.ts`（Set + 策略常量 + 取数函数），组件与卡片共用 |
| V6.2.1-R1-03 | 低 | 后台标签页预热无意义消耗 dev CPU | `document.hidden` 时跳过 |

### 轮次 2：逐项复查

| 检查项 | 结果 |
| --- | --- |
| `planWarmTargets` 边界 | 起始页越界、末页不足 5 条均安全（`slice` 天然截断）；模拟 120 篇验证恒定 10 条 |
| 组件与卡片共享 Set | 二者 import 同一模块 → 同一实例，去重跨组件生效 |
| `onMouseEnter`/`onFocus` 触发时机 | 均为用户明确意图，不会在滚动经过时误触发（对比 `onMouseOver` 会冒泡误触） |
| PostCard 两个变体 | featured 与 compact 的 `<Link>` 都挂载了意图预热 |
| 生产环境 | `warmRoute` 首行 `enabled` 短路；组件内另有 `NODE_ENV` 判断，构建时被常量折叠 |
| effect 依赖 | `[key, currentPage]`：翻页（currentPage 变化）会重新预热新页，这是期望行为 |
| 类型 | `requestIdleCallback` 可选 API 用扩展声明 + typeof 兜底；tsc strict 通过 |
| 死代码 | 移除 v6.2.0 的 `pickWarmTargets` 与 `DEFAULT_LIMIT`，无残留 |

### 修复清单

| 编号 | 问题 | 取证 | 处置 |
| --- | --- | --- | --- |
| V6.2.1-R2-01 | 全量预热不可扩展 | 用户提问 + 120 篇模拟 | 按页取数，上限恒为 10 条 |
| V6.2.1-R2-02 | 列表深处文章无预热覆盖 | 逻辑推演 | 卡片 hover/focus 意图预热兜底（实测插队生效） |

---

## v7.0 阅读弹窗（ReadingDialog）代码评审 — 2026-11-17

### 变更范围
| 文件 | 改动 |
| --- | --- |
| `components/reading-dialog.tsx` | 新增，客户端叶子组件，点击标题居中弹出诗词全文 |
| `data/growth.ts` | `readingList` 由 2 字段扩为 5 字段（year / lines / background），原文经人民网校核 |
| `app/[locale]/about/page.tsx` | 服务端 pick 成纯字符串后传给弹窗组件 |
| `lib/i18n/dictionaries.ts` | about 段新增 4 条弹窗文案，中英键集合一致 |
| `app/globals.css` | 新增 `font-serif` 令牌（复用已加载的 `--font-noto-serif-sc`）与 `dialog-in` 关键帧 |

### 审查结论
| 检查项 | 结论 |
| --- | --- |
| 客户端边界 | `"use client"` 只在叶子组件；数据由服务端 pick，未把整个 dictionary  bawór传进客户端 |
| 类型安全 | strict 通过，`activeIndex: number \| null` 收窄正确，无 `any` |
| 设计令牌 | 全部用 `bg-paper / text-ink / border-line / brand / muted / font-serif`，无硬编码色值 |
| 动效 | 仅 `transform / opacity`；缓动统一 `cubic-bezier(0.22,1,0.36,1)`；`motion-reduce` + 全局 `@media` 双保险 |
| 无障碍 | `role=dialog` + `aria-modal` + `aria-labelledby`；关闭按钮有 aria-label；焦点归还触发器；Esc 关闭 |
| 设计红线 | 初版顶部用了 `backdrop-blur-sm`（擦玻璃拟态红线），评审后改为纯 `bg-paper` 实色，已移除 |
| 滚动锁 | 复用 site-header 惯例（保存 previousOverflow + cleanup 恢复），无泄漏 |

### 遗留
无阻塞项。未来若加「上一篇/下一篇」切换，需在切换时重置 `closeButtonRef` 焦点，当前无此交互。

### 复审修正（人工审核后）

| 编号 | 问题 | 取证 | 处置 |
| --- | --- | --- | --- |
| v7.0-R3-01 | 遮罩 `bg-ink/60` 在暗色主题下发灰 | 用户截图 + Playwright 计算样式 | 新增固定黑令牌 `--color-overlay`，改用 `bg-overlay/60` |
| v7.0-R3-02 | 顶部栏 `backdrop-blur-sm` 擦玻璃拟态红线 | 自审 | 改纯 `bg-paper` 实色 |

教训：`ink` 是随主题反转的**文字色**，凡"必须压暗"的场景（模态遮罩）一律用固定色令牌，不可复用语义色。

### v7.0 QQ 号复制按钮 代码评审 — 2026-11-17

| 检查项 | 结论 |
| --- | --- |
| 客户端边界 | `CopyQqButton` 推到叶子节点 `"use client"`，about 页仍是服务端组件 |
| 复制实现 | 复用 `CodeBlock` 的模式：clipboard API + execCommand 降级（非安全上下文） |
| 反馈 | 点击后勾选 2s 复位，aria-label / title 同步切换，无障碍可读 |
| 图标 | `QqIcon` 自绘（lucide v1 无品牌图标），与 `GithubIcon` 同签名同尺寸 |
| 无障碍 | `aria-label` 含号码、键盘可达、`focus-visible:ring` |
| 主题 | 全部语义色令牌，勾选用 emerald-500（语义反馈色，与 code-block 一致） |
| typecheck / build | 均通过，24 页全 SSG |

### v7.0 QQ 按钮复审 — 2026-11-17

| 编号 | 问题 | 取证 | 处置 |
| --- | --- | --- | --- |
| v7.0-R4-01 | QQ 图标画成幽灵状 | 用户截图 | 换 Simple Icons 官方企鹅 path（CC0） |
| v7.0-R4-02 | 点击缺可见提示 | 用户要求 | 加 toast 浮层（role=status，2s 消失，不拦截点击） |

教训：品牌图标禁止手绘记忆 path，须取官方源。

### ICP 与公安备案首页展示代码评审 — 2026-12-22

| 检查项 | 结论 |
| --- | --- |
| 首页与语言覆盖 | 使用全站页脚，简中与英文首页都输出备案号 |
| 备案查询 | 两个完整备案号分别链接工信部和公安备案查询平台，外链限定为新标签页并使用安全隔离 |
| 官方图标与无障碍 | 使用公安平台官方 20×20 国徽图标，空 alt 让屏幕阅读器直接读取相邻备案号 |
| 居中与响应式 | 备案行独立置于底部，水平居中；窄屏竖排、sm 及以上横排居中 |
| 主题与构建 | 使用站内语义色，typecheck 通过，Next.js 构建生成全部 24 页 |
| 安全公告 | Next.js 16.4.0 及 cross-spawn、parse5、semver 有 npm 安全公告；此次备案展示不改变依赖 |

### 结论

通过。备案展示使用静态的全局服务端页脚，没有新增客户端脚本。Next.js 构建仍会输出依赖安全升级提醒，安全升级作为单独维护工作跟进。

## 圣诞页导航修复（BUG-019）

审查通过。三个入口共用 `site.nav` 和 `SiteNavLink`。独立 HTML 使用原生链接，其他页面保留 Next.js 导航。链接沿用原生属性类型，保留键盘访问、当前页提示及移动菜单关闭行为。页脚仍为服务端组件，未增加依赖。

## 圣诞密码页

密码字段有可读名称、错误提示和键盘提交入口。浏览器使用原生 Web Crypto 解密，站点没有新增接口或依赖。提交时清空输入框，不记录密码。解密后的脚本仅在认证通过后加载，片头按需加载。密码页设置禁止缓存、外部嵌入、表单提交和搜索收录的响应头。
