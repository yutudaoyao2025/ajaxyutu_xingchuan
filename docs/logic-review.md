# 业务逻辑审查记录

> 审查人：AI 协作会话 · 日期：2026-10-13 · 范围：全站业务模块
> 方法：逐模块走查数据流 → 枚举边界场景 → 记录结论与风险

## 1. 路由与渲染策略

| 路由 | 渲染方式 | 数据来源 | 审查结论 |
| --- | --- | --- | --- |
| `/` | 静态（SSG） | `lib/posts.ts` + `data/` | 通过：构建期读取，无动态 API |
| `/blog` | 静态（SSG） | `getAllPosts()` / `getAllTags()` | 通过 |
| `/blog/[slug]` | 静态 + `generateStaticParams` | `getPost(slug)` | 通过：`dynamicParams = false`，未知 slug 走 404 |
| `/projects` | 静态 | `data/projects.ts` | 通过 |
| `/about` | 静态 | `data/profile.ts` / `data/growth.ts` | 通过 |
| `*` | 静态 404 | — | 通过：自定义 not-found.tsx |

**风险记录**：`dynamicParams = false` 意味着新增文章必须重新构建才能访问——对静态博客是正确取舍（可缓存、无数据库压力），已记录在 AGENTS.md 后续路线。

## 2. MDX 内容管线

**数据流**：`content/posts/*.mdx` → gray-matter 解析 frontmatter → 正则提取 h2/h3 → GithubSlugger 生成锚点 → 阅读时长估算 → `getAllPosts()` 按日期倒序 → 页面消费。

逐项验证：

| 检查点 | 方法 | 结果 |
| --- | --- | --- |
| frontmatter 容错 | title/excerpt/date/tags 缺失时的 fallback | 通过：均有类型守卫与兜底值 |
| 锚点一致性 | `lib/posts.ts` 的 slugify 与 rehype-slug 均基于 github-slugger 算法 | 通过：TOC 链接与正文标题 id 一致（见测试记录 TC-04） |
| 重复标题 | github-slugger 自动追加 `-1` 后缀，两处同实例语义 | 通过 |
| 代码块内标题误提取 | 提取前先剥离 ``` 围栏代码块 | 通过 |
| 阅读时长 | 中文 350 字/分 + 英文 220 词/分，下限 1 分钟 | 通过：5 篇文章结果为 4–7 分钟，符合体感 |
| MDX 安全 | next-mdx-remote 默认 `blockJS: true`，禁用 `{}` 表达式 | 通过 |
| 代码高亮 | shiki github-dark + `keepBackground: false`，背景由 CSS 控制 | 通过 |

**边界场景**：

- 空 `content/posts/` 目录 → `getAllPosts()` 返回 `[]`，首页精选区渲染空数组（不报错），`/blog` 显示 0 篇——可接受， Mock 阶段不会发生
- 文件名为大写 / 含空格 → slug 即文件名去后缀，URL 需编码；当前内容均为小写连字符，规范已在 AGENTS.md 约定
- frontmatter 中 `date` 非 ISO 格式 → `formatDate` 返回原字符串兜底，不会 crash

## 3. 列表筛选逻辑（blog-list.tsx）

```
过滤 = 标签命中（activeTag 为空或包含） AND 关键词命中（标题/摘要/标签，大小写不敏感）
```

| 边界场景 | 预期行为 | 实现验证 |
| --- | --- | --- |
| 空关键词 | 忽略关键词条件 | `!keyword` 短路，通过 |
| 关键词含空格 | trim 后整串匹配 | 通过 |
| 标签与关键词同时生效 | 取交集 | `matchTag && matchKeyword`，通过 |
| 无匹配结果 | 显示空态 + 重置按钮 | 通过 |
| 再次点击已选标签 | 取消选中（toggle） | 通过 |
| 大小写混合搜索 | 不敏感 | 双侧 `toLowerCase()`，通过 |

**已知限制**：搜索为客户端内存过滤，数据量上限约几百篇无感知问题；后续接数据库需改为服务端搜索（已记录后续路线）。

## 4. 上下篇导航逻辑

以日期倒序列表为基准：`prev` = 数组中前一项（更新），`next` = 后一项（更早）。首篇文章的 `prev` 为 null，渲染空占位；末篇的 `next` 替换为"回到列表"卡片，避免出现死链接。

## 5. 状态与 hydration 安全

| 组件 | 动态状态 | 服务端/客户端一致性 |
| --- | --- | --- |
| SiteHeader | scrolled / menuOpen | 初始态 SSR 与客户端首渲染一致，effect 后才变化，无 mismatch |
| StatsStrip | Counter display | 初始 0，双方一致；进入视口后 rAF 更新 |
| SkillBars | width 动画 | 初始 width:0，双方一致 |
| BlogList | query / activeTag | 用户交互后变化 |
| Toc | activeId | 初始 null，IO 回调后更新 |
| ReadingProgress | scaleX | 初始 scrollYProgress=0 |

日期格式化刻意不用 `toLocaleDateString`（避免服务端时区与客户端时区差导致 hydration 错误），改为手工拼接——审查后确认无时区相关隐患。

## 6. 性能逻辑审查

- 动画属性全部限制在 `transform` / `opacity`
- `Reveal` / `Counter` / `SkillBar` 均 `once: true`，不重复触发
- Marquee 纯 CSS，跑马灯内容两 group 结构保证 `translateX(-50%)` 无缝
- 客户端组件清单：header / hero / stats / post-card / blog-list / toc / reading-progress / project-card / skill-bars / code-block / button / reveal / page-transition——首屏 JS 主要为动效与交互，无重型依赖

## 7. 审查结论

| 模块 | 代码审查 | 逻辑审查 | 遗留问题 |
| --- | --- | --- | --- |
| 设计系统 / 布局 | 通过 | 通过 | 无 |
| 首页 | 通过 | 通过 | 无 |
| 博客列表 | 通过 | 通过 | 客户端搜索上限（已记录） |
| 博客详情 / MDX | 通过 | 通过 | 无 |
| 项目页 | 通过 | 通过 | 无 |
| 关于页 | 通过 | 通过 | 无 |
| 内容管线 | 通过（有优化项，见代码审查 F-01） | 通过 | 无 |

---

## v6.0 逻辑审查记录（2026-10-17）

> 范围：改名数据一致性、主题状态机、文章/项目/关于三处数据与用户口述事实核对
> 方式：数据流走查 + 用户口述交叉验证 + 边界场景推演

### 1. 主题状态机（重点）

| 场景 | 推演结果 |
| --- | --- |
| 新用户（无存储、系统亮） | 内联脚本 → light；isomorphicLayoutEffect 校正 state → light；应用 effect 首次跳过 → 无双闪 ✓ |
| 老用户（存储 light） | 同上，首帧即 light，无「暗→亮」跳变 ✓ |
| 老用户（存储 dark、系统亮） | 存储优先 → dark ✓（不与系统联动，符合「用户手动指定不跟随」语义） |
| toggle | 先写 localStorage 再 setState → 应用 effect 二次运行写 attribute → 即时切换 ✓ |
| 系统偏好变化（无存储） | change 监听 → setTheme 跟随 ✓ |
| 隐私模式（localStorage 抛错） | getStoredTheme 容错返回 null → 按系统偏好；toggle 写入失败静默 → 当前会话生效 ✓ |
| StrictMode 双跑 | 应用 effect 首次跳过（ref 守卫），初始化幂等（纯读），无偏好篡改 ✓ |
| SSR | 初始 dark 与 SSR 一致；isomorphicLayoutEffect 在服务端降级为 useEffect，无 hydration mismatch ✓ |

### 2. 事实一致性核对（用户口述 vs 数据）

| 事实 | 数据落地 | 结论 |
| --- | --- | --- |
| 2025 年 9 月入学江西水利电力大学 | timeline[0]「2025.09 入学…数据科学与大数据技术专业」；profile.role「大二在读」；quickFacts「大二（2025 级）」 | ✓（修正了旧数据「2024.09 入学南昌理工学院」） |
| 2025 年 10 月加入智慧水利江西省重点实验室 · IB 信息协同实验室 | timeline[1]「2025.10…进入智慧水利江西省重点实验室」 | ✓（修正了旧数据「2025.03 加入」） |
| 大二转入计算机科学与技术、转全栈、任 25 级负责人 | timeline[2]「2026.09 转入计科，转向全栈…25 级负责人」 | ✓ |
| 现状：AI 数据分析项目 / 维护博客 / 背八股 | nowList 三条 | ✓ |
| 方向是全栈不是前端工程化 | about PageHeader stats「全栈开发」；profile.focus 改全栈栈 | ✓（修正旧值「前端工程化」） |
| 易迅 APP 2026.9.5–10.9，源码 address-book | projects[0] period + summary | ✓ |
| CampusNote 2026.9.5–10.15，源码 D:/uniapp/CampusNote | projects[2] period + summary | ✓ |
| 博客 2026.9.30–至今（维护中） | projects[1] period「2026.09.30 — 至今（维护中）」 | ✓ |
| 5 篇文章日期（8.15/8.20/8.25/9.22/10.10） | frontmatter date 逐篇核对；列表按日期倒序 | ✓ |

### 3. 文章内容管线

- `getFeaturedPosts(3)`：3 篇 featured（js-to-ts-why / n-queens-dfs / waterfall-image-size）→ 首页精选正好 3 篇，无补位逻辑介入 ✓
- 标签聚合：5 篇共 13 个去重标签，`getAllTags` 按频次倒序驱动筛选 UI ✓
- 阅读时长：中文 350 字/分钟估算，文章均在 4–5 分钟档，符合实际 ✓
- 文章间引用：「下一篇」指向 js-to-ts-fast（实际存在）✓

### 4. 边界场景

- 项目页「进行中」统计：期间含「维护中」也计入（否则博客维护中却显示 0）✓ 已修复
- 删除旧文章后旧 slug：generateStaticParams 不再产出，访问 /blog/nextjs16-notes → 404 ✓（已验证）
- sitemap：随新文章自动更新 ✓（构建产物验证）

### 5. 结论

| 模块 | 逻辑审查 | 遗留 |
| --- | --- | --- |
| 主题状态机 | 通过（8 场景全推演） | 无 |
| 改名链路 | 通过（title/OG/footer/package/lock 五处一致） | 无 |
| 文章管线 | 通过 | 无 |
| 项目/关于数据 | 通过（与用户口述逐条核对） | 占位社交链接待用户提供 |

---

## v6.1 逻辑审查记录（2026-10-17）

> 范围：中英双系统行为链路 + 数据事实 + SEO 输出；每条均经生产环境实测取证

### 1. 语言协商与切换（行为链路）

| 场景 | 期望 | 实测 | 结论 |
| --- | --- | --- | --- |
| 首次访问 `/`，无 cookie，Accept-Language 含 en | → `/en` | 307 → /en | ✅ |
| 首次访问 `/`，cookie=NEXT_LOCALE=zh，Accept-Language=en | → `/zh`（cookie 优先） | 307 → /zh | ✅ |
| 访问 `/`（curl 默认无语言头） | → 默认语言 zh | 307 → /zh | ✅ |
| 已带前缀 `/zh/blog` | 直通不跳转 | 200 | ✅ |
| 语言切换器点击（/zh/blog → EN） | 同路径换语言 | → /en/blog，内容为英文 | ✅ |
| 静态资源 `/avatar.jpg` | 直通 | 修复前 307→404，修复后 200（见代码审查 R3-01） | ✅ 修复后 |

### 2. 语言隔离（内容链路）

| 检查项 | 实测 | 结论 |
| --- | --- | --- |
| EN 文章列表 | 5 篇英文标题 + 英文摘要 + 英文标签（Algorithms/Case Study…） | ✅ 中英互不串台 |
| EN 文章详情 | 标题/摘要是文、日期 `August 25, 2026`、阅读时长 `5 min read`、文件路径含 `en/`、TOC 标题英文 | ✅ |
| 上下篇导航 | 在同一语言内计算（getAdjacentPosts 按 locale 取集合） | ✅ |
| 首页精选 | `getFeaturedPosts(3, locale)` 各语言取各自 featured | ✅ |
| 标签筛选 | 由当前语言的 frontmatter tags 聚合 | ✅ |

### 3. SEO 输出

| 检查项 | 实测 | 结论 |
| --- | --- | --- |
| html lang | `/zh` → `lang="zh-CN"`；`/en` → `lang="en"` | ✅ |
| hreflang | 每页输出 zh-CN / en / x-default 三条 alternate | ✅ |
| canonical | 修复前全部指向语言根（重复内容风险）；修复后各页指向自身 URL | ✅ 修复后 |
| sitemap | 18 条 URL（4 静态 ×2 语言 + 5 文章 ×2 语言） | ✅ |
| 部署前提 | `site.url` 默认 `http://localhost:3000`，**上线必须设 `NEXT_PUBLIC_SITE_URL=https://ajaxyutu.com`**，否则 canonical/sitemap 指向本地 | ⚠️ 部署清单项 |

### 4. 数据事实核对（用户口述 vs 站点数据）

| 事实 | 落地 | 结论 |
| --- | --- | --- |
| 易迅 APP 2026.9.5–10.9、100+ 成员注册、源码见 address-book（仅我知，不展示） | projects[0]：期间、metrics 100+、highlight「100+ 成员数据迁移」；summary 已删源码路径 | ✅ |
| CampusNote 2026.9.5–10.15、源码见 D:/uniapp/CampusNote（不展示） | projects[2]：期间正确、summary 已删路径 | ✅ |
| 博客 2026.9.30–至今（维护中） | projects[1]：slug xingchuan、期间含「维护中」、统计计入进行中 | ✅ |
| GitHub yutudaoyao2025 / 邮箱 2744187983@qq.com / ajax_yutu2025@outlook.com | profile.socials + 页头/页脚/关于页；B站占位已删 | ✅ |
| 关于页介绍用指定文案 | profile.intro 与用户原文逐字一致（中英双版） | ✅ |
| NOW 区换文章推荐（9 首诗词） | growth.readingList + 关于页 READING 区；「会唱」笔误按通行题名改为「会昌」 | ✅ |
| 方向为全栈 | PageHeader stats / profile.focus / 技能栈（Java / Spring Boot 在列） | ✅ |

### 5. 主题系统与 i18n 的交叉

- 主题（localStorage `moji-theme`）与语言（cookie `NEXT_LOCALE`）相互独立，互不覆盖 ✅
- 两种语言下选中态、画廊粒子、主题切换均走既有链路，未因路由重构回归（截图复核）✅

### 6. 结论

| 模块 | 逻辑审查 | 遗留 |
| --- | --- | --- |
| 语言协商/切换 | 通过（6 场景实测） | 无 |
| 内容语言隔离 | 通过（5 项实测） | 无 |
| SEO | 通过（修复 canonical 后） | 部署需设 NEXT_PUBLIC_SITE_URL |
| 数据事实 | 通过（7 组逐条核对） | 无 |

---

## v6.1.1 逻辑审查记录（2026-10-17）

> 范围：主题首帧链路（重点） / 表格渲染链路 / 删块后页面结构 / 时间线几何
> 每条结论均以生产或开发环境的实测数据为准

### 轮次 1：主题初始化脚本的方案演进（本轮最关键的一处逻辑）

初版修复用 `next/script(strategy="beforeInteractive")` 消除 React 报错，但**逻辑审查推翻了它**：

| 方案 | React 报错 | 主题首帧（逐帧 rAF 采样） | 判定 |
| --- | --- | --- | --- |
| A. `<head>` 内联 `<script>`（v6.1 原状） | ❌ 有（客户端渲染报错） | 首帧正确 | 不可接受（用户明确要求修） |
| B. `next/script` beforeInteractive | ✅ 无 | `dark, dark, dark, light…` —— **第 3 帧才变亮** | **不可接受**（生产产物实测：脚本注入位置在 `</head>` 之后 4207 vs 4036，dev 与 prod 一致，非开发态特例） |
| C. 仅服务端渲染 `{typeof window === "undefined" && <script/>}` | ✅ 无 | `light, light, light…` —— **首帧即正确** | ✅ 采用 |

> 教训：`beforeInteractive` 的语义是「先于 Next 代码执行」，**不等于「在 `<head>` 内同步执行」**。用它消除报错的同时把脚本挪到 body，等于用首屏闪烁换了个安静的控制台——闪烁对用户更致命。

补充验证（方案 C）：
- 连续两次客户端导航（首页 → 博客 → 项目）后 console error 仍为 0，无 hydration 告警
- 剩余控制台 warning 仅 headless 软件渲染的 `GPU stall due to ReadPixels`，属测试环境特性，与代码无关

### 轮次 2：结构与链路一致性

| 检查项 | 实测 | 结论 |
| --- | --- | --- |
| 表格渲染（中） | `js-to-ts-fast` 两张表：路线/做法/适合(3 行)、坑/现象/解法(5 行)，`thead`+`tbody` 结构正确 | ✅ |
| 表格渲染（英） | `en/blog/n-queens-dfs` 有 2 张表正常渲染 | ✅ 中英同源同管线 |
| 表格窄屏 | wrapper 保留 `overflow-x-auto` + 边框圆角，窄屏横向滚动兜底 | ✅ |
| 删封面后文章页 | `~/content/posts/...` 角标与渐变块从 DOM 消失（`coverBlockPresent: false`） | ✅ 无残留 |
| 删 PROFILE 区 | 关于页二级标题仅剩「文章推荐 / 技术栈 / 成长时间线 / CTA」，bio 文本 `hasBio: false` | ✅ 编号连续无撞号 |
| 时间线几何 | 竖线 x=168、圆心 x=169（骑线 1px 内）；圆圈右缘比日期左缘早 27px，无重叠 | ✅ |
| 时间线垂直对齐 | 圆圈 top 比日期文本 top 低 5px，20px 行高内居中 | ✅ |
| 文章元信息 | TOC、阅读时长、上下篇导航、标签均未受删块影响 | ✅ |
| 语言切换 / 主题切换 | 导航往返后 URL 与内容语言正确，主题持久化正常 | ✅ |
| 死样式 | `hero-grid` 仍被文章卡封面使用 | ✅ 非死代码 |

### 结论

| 模块 | 逻辑审查 | 遗留 |
| --- | --- | --- |
| 主题首帧链路 | 通过（三方案对比后选定无报错 + 无闪烁的最优解） | 无 |
| 内容渲染 | 通过（表格全站恢复，中英一致） | 无 |
| 页面结构 | 通过（两处删块无残留、编号连续） | 无 |
| 时间线几何 | 通过（像素级实测） | 无 |

---

## v6.2.0 逻辑审查记录（2026-10-17）

> 范围：预热链路是否真的解决了用户提出的问题、是否引入副作用、边界是否成立

### 轮次 1：方案可行性（先评估再动手）

用户提出的思路：「进入博客界面后就提前加载，利用用户挑选文章的停留时间差」。评估结论：**可行**，理由与实测：

| 评估项 | 结论 |
| --- | --- |
| 等待是否真实存在 | 是。Next 开发模式按需编译，冷启动实测首次点击 8043ms，后续 358-878ms |
| 等待是否可被提前消化 | 是。预热 4 篇耗时 9334ms（后台），之后**连未预热的那篇**点击也只要 647ms——共享管线的编译开销被吸收 |
| 生产是否需要 | 不需要。静态预渲染 + Link prefetch 已覆盖，组件仅在 dev 生效 |
| 用户时间差是否够用 | 够。预热 5 篇约 9-12s，而用户浏览列表通常 5-20s；即使没跑完，已跑过的那些也不慢 |

### 轮次 2：副作用与边界

| 检查项 | 实测/推理 | 结论 |
| --- | --- | --- |
| 是否影响生产 | `NODE_ENV !== development` 直接 return；构建时常量折叠 | ✅ 零影响 |
| 是否拖慢列表页可交互时间 | 预热在 `requestIdleCallback`（兜底 1.5s 超时）之后才开始，且逐篇错开 | ✅ 不与首屏争抢 |
| 是否造成重复请求 | StrictMode 与跨页重叠已用 Set 消除；实测首页 3 条 → 列表页仅补 2 条 | ✅ |
| 失败是否影响浏览 | fetch 全部 catch；用户点击仍走正常编译 | ✅ 降级安全 |
| 用户立刻点击 | 若在 ~1s 内点击，预热未完成，仍会等编译 | ⚠️ 已知边界，已在 `docs/performance.md` 记录 |
| 整页刷新后 | 模块级 Set 随上下文重建，重新预热（此时 dev 缓存已热，代价极低） | ✅ 可接受 |
| 与语言切换的关系 | 预热 URL 不含语言前缀，经代理层补全；切换语言后语言不同，dev 缓存按路由参数区分 | ✅ 无冲突 |
| 页面错误 | 三轮实测（冷启动、首页→列表、去重验证）均 0 错误 | ✅ |

### 结论

| 模块 | 逻辑审查 | 遗留 |
| --- | --- | --- |
| 方案可行性 | 通过（用户思路成立，实测数据支撑） | 无 |
| 副作用控制 | 通过（生产零影响、失败降级、请求去重） | 无 |
| 边界 | 已知边界一条（点击过快），已文档化 | 用户体验层面可接受 |
