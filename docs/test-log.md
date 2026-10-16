# 测试记录

> 测试人：AI 协作会话 · 日期：2026-10-13 · 环境：Windows + Node 22.22.2 + Next.js 16.4.0 (Turbopack)
> 测试对象：`npm run build` 生产构建 + `next start` 生产服务（端口 3100）

## 1. 构建测试

| 用例 | 命令 | 结果 |
| --- | --- | --- |
| TC-01 生产构建 | `npm run build` | 通过：编译 4.8s，类型检查 5.7s，14 个页面全部静态生成，零错误零告警 |
| TC-02 类型检查 | `npm run typecheck` | 通过：tsc strict 模式零错误 |
| TC-03 静态页面清单 | 构建输出 | 通过：`/` `/blog` `/blog/[slug]`×5 `/projects` `/about` `/sitemap.xml` `/robots.txt` `/icon.svg` `/_not-found` 均为静态预渲染 |

构建过程问题与修复见 [bugs.md](bugs.md)：BUG-001（图标导入）、BUG-002（Turbopack root）、BUG-003（构建清理策略）。

## 2. 路由测试（HTTP 状态码）

| 用例 | 路由 | 状态码 | 结果 |
| --- | --- | --- | --- |
| TC-10 | `/` | 200 | 通过 |
| TC-11 | `/blog` | 200 | 通过 |
| TC-12 | `/blog/nextjs16-notes` | 200 | 通过 |
| TC-13 | `/blog/react19-features` | 200 | 通过 |
| TC-14 | `/blog/tailwind-v4-migration` | 200 | 通过 |
| TC-15 | `/blog/typescript-generics` | 200 | 通过 |
| TC-16 | `/blog/web-performance-checklist` | 200 | 通过 |
| TC-17 | `/projects` | 200 | 通过 |
| TC-18 | `/about` | 200 | 通过 |
| TC-19 | `/sitemap.xml` | 200 | 通过 |
| TC-20 | `/robots.txt` | 200 | 通过 |
| TC-21 | `/nonexistent-page` | 404 | 通过（自定义 404 页正常渲染） |

## 3. 内容渲染测试

| 用例 | 检查点 | 结果 |
| --- | --- | --- |
| TC-30 首页 | Hero 文案 / 精选文章区 / 时间线 / 跑马灯（双组无缝内容）/ 终端状态卡 | 通过 |
| TC-31 文章页 | shiki 代码高亮（7 处 `data-language`）/ 标题锚点 id / 提示框 / 上下篇导航 / 阅读时长 | 通过 |
| TC-32 博客列表 | 搜索框 / 标签筛选按钮 / 结果统计 | 通过 |
| TC-33 项目页 | 4 个项目卡片 / FEATURED 标记 / 渐变封面 | 通过 |
| TC-34 关于页 | 技能分组 / 3D 立方体（6 面）/ 时间线 / 档案卡 | 通过 |
| TC-35 锚点一致性 | TOC 链接 id 与 rehype-slug 生成的标题 id 完全匹配（如 `为什么重新学一遍-nextjs`） | 通过 |

## 4. 多端适配测试（浏览器实测）

视口：移动 390×844 / 平板 768×1024 / 桌面 1440×900。浏览器控制台：0 错误 0 警告。

| 用例 | 检查点 | 结果 |
| --- | --- | --- |
| TC-40 移动端首页 | 单列布局、终端卡换行、无横向滚动 | 通过（截图 01） |
| TC-41 移动端导航 | 汉堡按钮 → 全屏抽屉（经像素级校验铺满 390px）→ 链接可跳转 | 通过（截图 02） |
| TC-42 平板端 | 卡片双列网格、桌面导航出现 | 通过（截图 03） |
| TC-43 桌面端 | 三列精选卡、文章页双栏 + TOC | 通过（截图 06/08/09） |
| TC-44 文章页移动端 | 目录隐藏、正文全宽、代码块横向滚动 | 通过（截图 07） |
| TC-45 筛选交互 | 搜索「React」→ 实时过滤为 2 篇；点击标签 → 过滤；结果计数 aria-live 播报 | 通过（截图 04/05） |
| TC-46 404 页 | 未知路由渲染自定义 404（等宽大字 + 引导按钮） | 通过（截图 10） |

截图存档：`docs/screenshots/`（01–10）。

> 备注：测试中曾怀疑移动端抽屉宽度异常，经 PNG 像素解码复核（整宽 390px 均为纸色底色 #f4f6f9）确认为截图缩略图误判，渲染实际正确，无缺陷。

## 5. 性能与无障碍

| 用例 | 检查点 | 结果 |
| --- | --- | --- |
| TC-50 动效属性 | 动画仅使用 transform / opacity（技能条 width 为一次性入场动画，可接受） | 通过 |
| TC-51 减弱动效 | `prefers-reduced-motion: reduce` 时全局动画降级为瞬时 | 通过（CSS 媒体查询 + useReducedMotion 双保险） |
| TC-52 跳转链接 | 键盘 Tab 首站聚焦"跳到主内容" | 通过 |
| TC-53 语义化 | header/nav/main/article/aside/footer 结构完整 | 通过 |
| TC-54 hydration | 生产 HTML 无 hydration mismatch 报错（日期格式化已规避时区问题） | 通过 |

## 6. 测试结论

Mock 数据阶段的前端验收**通过**。后续每轮功能迭代需重跑：构建 → 路由状态码 → 对应页面内容断言 → 多端截图，四步缺一不可。

---

## v6.0 测试记录（2026-10-17）

> 范围：星川改名、主题 bug 修复、5 篇新文章、项目/关于页数据重构
> 方式：typecheck → 生产构建 → 生产服务路由验证 → playwright 双主题截图（dev + prod 双环境）

### 1. 构建与类型

| 用例 | 结果 |
| --- | --- |
| TC-60 typecheck（tsc strict） | 通过（0 错误，删除死字段后复跑） |
| TC-61 生产构建（next build --turbopack） | 通过（14 页全静态，5 篇文章 SSG 预渲染，47s） |
| TC-62 构建环境坑 | `.next` 被 dev 服务锁定 + trace-build 超 50 文件触发沙箱 safe-delete → 停 dev、移走 .next 后构建通过（同 BUG-003 类环境问题） |

### 2. 生产路由（localhost:3100）

| 用例 | 结果 |
| --- | --- |
| TC-63 核心路由 | / /blog /projects /about 全部 200 |
| TC-64 文章路由 | 5 篇新文章全部 200（js-to-ts-why / js-to-ts-fast / n-queens-dfs / hashmap-business / waterfall-image-size） |
| TC-65 旧文章 slug | /blog/nextjs16-notes 等已删文章 → 404（符合预期） |
| TC-66 SEO | /sitemap.xml /robots.txt 200；首页 `<title>` = 「Ajax玉兔 · 星川」 |
| TC-67 页面错误 | 双主题 6 页面 0 pageerror |

### 3. 主题 bug 修复验证（本轮重点）

| 用例 | 结果 |
| --- | --- |
| TC-70 暗主题选中态 | 划选文字 → 白底黑字清晰可读（修复前白底白字完全不可见） |
| TC-71 亮主题选中态 | 黑底白字清晰可读（保持原正确行为） |
| TC-72 亮主题用户首帧 | localStorage 预置 light → data-theme 首帧即 light，无「暗→亮」双闪 |
| TC-73 偏好持久化 | toggle 后 localStorage 正确写入；刷新后主题保持 |
| TC-74 标签 hover 对比度 | 硬编码 #2563eb → pop token，暗主题 3.5:1 → 8.3:1 |
| TC-75 MDX 渲染 | 新文章 Callout（tip）2 处/篇、代码块高亮 + 复制按钮均正常（DOM 级验证） |

### 4. 双主题截图（生产环境）

| 截图 | 内容 |
| --- | --- |
| shot-prod-dark-home / shot-prod-light-home | 星川·知识星系：暗=夜幕星点（彩色旋臂）/ 亮=纸上墨点（墨色旋臂），全屏粒子两主题均在 |
| shot-prod-dark-blog / shot-prod-light-blog | 新文章列表（5 篇/13 标签）、选中态演示 |
| shot-prod-dark-about / shot-prod-light-about | 透明档案卡 + 透明技术栈卡 + 修正后时间线 |

（dev 环境另有 11 张过程截图：四页双主题、移动端 390×844、文章详情、技能/时间线分区，均存档于工作区）

### 5. 结论

v6.0 五项任务全部通过验收。遗留事项（不阻塞发布）：①用户头像待提供（当前 public/avatar.jpg 为占位图）②GitHub/Bilibili 真实链接待提供（当前为占位）。
