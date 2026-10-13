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
