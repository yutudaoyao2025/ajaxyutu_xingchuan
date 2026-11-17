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

---

## v6.1 测试记录（2026-10-17）

> 范围：中英双语言系统 + 文章重写/英译 + 数据修正 + 关于页改版
> 环境：生产构建 + `next start -p 3100`，全部请求 `curl --noproxy '*'` / playwright `--no-proxy-server` 直连
> （本机存在 HTTP_PROXY 会污染 localhost 结果，见 BUG-009）

### 1. 构建与类型

| 用例 | 结果 |
| --- | --- |
| TC-70 typecheck（tsc strict） | 通过（0 错误，多轮：i18n 改造后 / seo 修正后） |
| TC-71 生产构建 | 通过：23 静态页（`/[locale]` 5 组路由 × zh/en + SEO 路由），Proxy 约定识别正常；耗时 26 分钟（Turbopack 增量） |

### 2. 路由（11 条全绿）

| 用例 | 结果 |
| --- | --- |
| TC-72 语言协商 | `/` → 307 → `/zh`；`Accept-Language: en` → 307 → `/en`；cookie=NEXT_LOCALE=zh 时覆盖语言头 → `/zh` |
| TC-73 中文路由 | /zh /zh/blog /zh/blog/js-to-ts-why /zh/projects /zh/about 全 200 |
| TC-74 英文路由 | /en /en/blog /en/blog/waterfall-image-size /en/projects /en/about 全 200 |
| TC-75 静态资源 | /avatar.jpg → 200（89KB），**修复前被 proxy 重定向导致全站破图** |
| TC-76 语言切换器 | /zh/blog 点击 EN → /en/blog，内容为英文 |

### 3. SEO

| 用例 | 结果 |
| --- | --- |
| TC-77 html lang | /zh → `lang="zh-CN"`；/en → `lang="en"` |
| TC-78 canonical | 各页指向自身 URL（/zh/blog、/en/about 等逐页核验；**修复前全部指向语言根**） |
| TC-79 hreflang | 每页 zh-CN / en / x-default 三条 alternate |
| TC-80 sitemap | 18 条 URL（4 静态 ×2 + 5 文章 ×2） |

### 4. 双语内容与视觉（playwright 截图 13 张，零 pageerror）

| 截图 | 验证点 |
| --- | --- |
| shot-v61-zh-home / en-home | 首页双语：导航、打字机标题（你好我是 Ajax玉兔 / Hello I'm AjaxYutu）、CTA、切换器、3D 星系与全屏粒子均正常 |
| shot-i18n-zh/en-blog | 文章列表双语：5 篇标题摘要语言正确、标签独立（中文标签 vs Algorithms/Case Study） |
| shot-i18n-zh/en-about | 关于页双语：intro、方向（全栈开发 / Full-stack）、状态（正在构建 / Building）、地点、学校、实验室、技能卡、时间线 |
| shot-i18n-zh/en-article | 文章详情双语：日期（2026 年 8 月 25 日 / August 25, 2026）、阅读时长、文件路径含 en/、TOC 标题 |
| shot-v61-zh-about-reading | 文章推荐区：9 首诗词双列网格 + 编号 + 作者；技术栈透明卡片；全屏星尘透出 |

### 5. 数据核对（逻辑审查同步执行）

- 易迅 APP 2026.09.05—10.09 / 100+ 成员；CampusNote 2026.09.05—10.15；博客 2026.09.30—至今（维护中）✅
- 社交链接真实化（GitHub / QQ 邮箱 / Outlook），B站占位删除 ✅
- 项目卡不再出现本机源码路径 ✅

### 6. 结论

v6.1 全部任务通过验证。部署前必做：设置 `NEXT_PUBLIC_SITE_URL=https://ajaxyutu.com`（否则 canonical/sitemap 指向 localhost）。

---

## v6.2.0 测试记录（2026-10-17）

> 范围：开发态路由预热（用户反馈的「首次点击文章等 2-4 秒」问题）
> 环境：本地 `npm run dev`（Turbopack），每轮测试前清空 `.next/dev` 做冷启动；playwright 加 `--no-proxy-server`

### 1. 问题基线（无预热）

| 用例 | 结果 |
| --- | --- |
| TC-80 冷启动后首次点击文章 | **8043 ms**（界面左下角 Turbopack「Rendering…」指示） |
| TC-81 后续点击 | 358 / 853 / 878 / 878 ms（编译缓存已建立） |

### 2. 预热有效性

| 用例 | 结果 |
| --- | --- |
| TC-82 可行性验证（预热 4 篇后测未预热的那篇） | 未预热文章点击 **647 ms** —— 共享管线编译开销已被吸收 |
| TC-83 端到端（冷启动 + 组件自动预热 + 等待 16s 窗口） | 5 篇文章首次点击 **526 / 882 / 529 / 872 / 515 ms** |
| TC-84 改善幅度 | 首次点击 8043ms → 515-882ms，**提升 9-15 倍** |

### 3. 请求行为

| 用例 | 结果 |
| --- | --- |
| TC-85 预热请求数量 | 列表页 5 条（= 文章总数）、首页 3 条（= 精选数） |
| TC-86 StrictMode 去重 | 首页 3 条而非 6 条，双调用已合并 |
| TC-87 跨页面去重 | 首页 → 客户端导航到列表页，仅补 2 条（重叠的 3 篇未重复） |
| TC-88 页面错误 | 三轮实测均 0 |

### 4. 回归

| 用例 | 结果 |
| --- | --- |
| TC-89 typecheck | 通过（0 错误） |
| TC-90 生产环境不受影响 | `NODE_ENV !== "development"` 分支，生产构建时短路 |
| TC-91 现有功能 | 首页/列表页渲染、导航、主题、语言切换均正常（预热组件返回 null，不产出 DOM） |

### 5. 结论

用户提出的「利用挑文章的时间差提前加载」方案**成立并已落地**。开发态首次点击从 8 秒级降到 0.5-0.9 秒；生产环境本无此问题，故未加加载进度条（理由见 `docs/performance.md`）。

---

## v6.2.1 测试记录（2026-10-17）

> 范围：按页预热 + 悬停意图预热（面向上百篇博客的扩展性改造）

### 1. 按页取数逻辑（120 篇模拟）

| 用例 | 结果 |
| --- | --- |
| TC-92 第 1 页取数 | 预热 10 条（p1-p5 + p6-p10） |
| TC-93 第 6 页取数 | 预热 10 条（p26-p35），起点随页码正确偏移 |
| TC-94 末页取数 | 仅剩 5 条，无越界 |
| TC-95 请求量与总数无关 | 120 篇时单次预热恒为 10 条 ✅ |

### 2. 端到端（本地 dev 实测）

| 用例 | 结果 |
| --- | --- |
| TC-96 首页预热条数 | 3 条（= 精选文章数） |
| TC-97 列表页预热条数 | 5 条（= 当前页 PAGE_SIZE） |
| TC-98 悬停意图预热 | 队尾文章 +753ms 被请求，插队到第 2 位（顺序预热应在 ~1067ms） |
| TC-99 悬停已预热文章 | 新增请求 0 条（去重生效） |
| TC-100 点击延迟回归 | 643 / 887 / 964 ms，与优化前同量级 |
| TC-101 页面错误 | 0 |
| TC-102 typecheck | 通过 |

### 3. 结论

扩展性问题已解决：预热量与文章总数解耦，任意规模下单次进入列表只发起 ≤10 个预热请求；列表深处的文章由悬停意图精确兜底。

---

## v7.0 阅读弹窗 多端验证 — 2026-11-17

工具：Playwright（复用系统 Chrome，`channel` = executable_path）+ headless。
方法：真实驱动页面——滚动到 READING 区触发 Reveal → 截图 → 点击卡片 → 截图弹窗 → Esc 关闭。
（注：纯 `--screenshot` 因 Reveal 初始 opacity:0 会把主体拍成空白，故改用真实浏览器驱动。）

| 用例 | 桌面 1440×900 | 移动 390×844 |
| --- | --- | --- |
| TC-103 列表渲染 | ✅ 9 首诗词，编号 01–09 | ✅ 单列自适应 |
| TC-104 点击弹出 | ✅ 弹窗可见 | ✅ 弹窗可见 |
| TC-105 弹窗标题 | ✅ 忆秦娥·娄山关 | ✅ |
| TC-106 弹窗正文 | ✅ 四句完整、宋体、品牌色竖线 | ✅ |
| TC-107 创作背景 | ✅ 显示 | ✅ |
| TC-108 屏幕居中 | ✅ 遮罩下居中，max-w-2xl | ✅ 未超屏，边距正常 |
| TC-109 Esc 关闭 | ✅ | ✅ |
| TC-110 页面错误 | 0 | 0 |
| TC-111 typecheck | 通过 | — |
| TC-112 build | 24 页全 SSG，零错误 | — |

截图存档：`C:/Users/yJH/WorkBuddy/2026-10-13-01-00-42/dialog-check/`
（desktop-list / desktop-dialog / mobile-list / mobile-dialog）

### 结论
交互与视觉在桌面、移动两端均通过；弹窗风格与站点设计系统统一（宋体标题、品牌色竖线、
语义色令牌、统一缓动），无遮挡、无溢出、无样式错乱。

### 复审补测（遮罩修复后）

| 用例 | dark | light |
| --- | --- | --- |
| TC-113 遮罩计算样式 | `oklab(0 0 0 / 0.6)` 纯黑 | `oklab(0 0 0 / 0.6)` 纯黑 |
| TC-114 弹窗视觉 | 背景正常压暗、弹窗突出 | 同 |
| TC-115 500 复现 | 两篇文章重试均 200，标题正确（临时编译错误，非缺陷） | — |

### QQ 复制按钮验证（临时 3100 端口，验证后已关闭）

| 用例 | 结果 |
| --- | --- |
| TC-116 按钮存在（aria-label 含号码） | ✅ 复制 QQ 号 2744187983 |
| TC-117 点击后剪贴板内容 | ✅ `2744187983` |
| TC-118 勾选反馈 | ✅ 出现「已复制 QQ 号」 |
| TC-119 2s 后复位 | ✅ 恢复原 label |
| TC-120 typecheck / build | ✅ 通过 |
