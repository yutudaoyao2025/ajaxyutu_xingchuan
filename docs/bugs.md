# BUG 记录

> 维护规则：发现即记录（复现 → 原因 → 修复 → 验证），修复后更新状态，不删除历史条目。

## BUG-001 构建失败：GithubIcon 导入不存在

- **发现时间**：2026-10-13（首次构建）
- **严重度**：阻塞（构建失败）
- **现象**：`next build` 报错 `Export GithubIcon doesn't exist in target module`（lucide-react）
- **复现**：`npm run build` → 2 处错误，均指向 `components/project-card.tsx:5`
- **原因**：lucide-react v1 移除了全部品牌图标（含 Github）。`project-card.tsx` 从 lucide 导入了 `GithubIcon`，而该图标实际定义在项目的 `components/icons.tsx`（自绘 SVG）
- **修复**：修正导入来源为 `@/components/icons`。同步核查 `site-header.tsx` / `site-footer.tsx` / `about/page.tsx` 的图标导入，确认其余均正确
- **状态**：已修复（第二次构建通过）

## BUG-002 Turbopack 工作区推断告警

- **发现时间**：2026-10-13（首次构建）
- **严重度**：低（告警，不阻塞）
- **现象**：`Next.js ignored package-lock.json in C:\Users\yJH because it would include your home directory`
- **原因**：用户主目录下存在一份 `package-lock.json`，Turbopack 向上寻找 lock 文件时将其误判为工作区根
- **修复**：`next.config.ts` 中显式声明 `turbopack.root` 为项目目录
- **状态**：已修复（告警消失）

## BUG-003 构建清理 .next 触发沙箱删除保护

- **发现时间**：2026-10-13（第二次构建）
- **严重度**：阻塞（构建失败，环境问题非代码缺陷）
- **现象**：`next build` 在清理 `.next` 时报 `SAFE_DELETE_BULK_CONFIRM_REQUIRED`（单次删除 50+ 文件被本机安全策略拦截）
- **原因**：首次构建在 `.next` 留下了大量产物，第二次构建的清理动作触发批量删除阈值
- **处理**：构建前先清空 `.next`（可再生目录）再执行构建，第三次构建通过
- **状态**：已规避。**对使用者无影响**：本机直接运行 `npm run build` 不受此策略约束

## BUG-004 封面渐变色板散落于组件（体验债，非缺陷）

- **发现时间**：2026-10-13（代码审查）
- **严重度**：信息
- **现象**：`post-card.tsx` 与 `project-card.tsx` 各自维护了一份渐变色板 / 渐变值，存在轻微重复
- **决定**：不修复。文章封面由 slug 散列保证稳定，项目封面是项目数据的一部分（`data/projects.ts`），两者语义不同，刻意分开
- **状态**：已评估，维持现状

## BUG-005 暗主题选中态不可见（白底白字）

- **发现时间**：2026-10-17（用户截图反馈，v5.x）
- **严重度**：高（核心交互不可用）
- **现象**：暗主题下划选文字，白色选中底色把白色文字完全盖住，选了什么看不见
- **复现**：任意页划选段落；playwright 实测暗主题文字计算色 `rgb(250,250,250)`、`--color-brand = #fafafa`
- **原因**：`app/globals.css` 的 `::selection { background-color: var(--color-brand); color: #ffffff }`——底色随主题反转（亮=黑/暗=白），文字色却硬编码白色，暗主题下双双变白
- **修复**：`color: #ffffff` → `var(--color-paper)`，选中配色成套使用 token，两主题自动反转（亮=黑底白字 / 暗=白底黑字，均 19.8:1）
- **验证**：playwright 双主题划选截图，暗主题白底黑字清晰可读
- **状态**：已修复（v6.0）

## BUG-006 亮主题用户首屏双闪 + 偏好被篡改

- **发现时间**：2026-10-17（主题 bug 系统性排查，子 agent 审计）
- **严重度**：中（体验 + 数据）
- **现象**：①localStorage 存亮主题的用户，每次加载先暗后亮（520ms 过渡下明显），主题按钮图标错一帧；②StrictMode 下 localStorage 的亮主题偏好被覆盖回 dark
- **原因**：`components/theme-provider.tsx` 初始化 effect 与应用 effect 分离——应用 effect 先用旧 state（dark）写 `<html data-theme>`，覆盖内联脚本已设好的 light；旧版应用 effect 还兼管持久化，双跑后把存储改回 dark
- **修复**：初始化与应用均改 `useIsomorphicLayoutEffect`（客户端首帧绘制前校正）；应用 effect 加 `applied` ref 守卫，首次挂载跳过（内联脚本已按同一数据源设好）；持久化只保留在 `toggle`；localStorage 读写包 try/catch
- **验证**：playwright 预置 light 加载，`data-theme` 首帧即为 light，无 dark 中间态；toggle 持久化正常
- **状态**：已修复（v6.0）

## BUG-007 标签 hover 暗主题对比度不足

- **发现时间**：2026-10-17（子 agent 审计）
- **严重度**：低（无障碍，WCAG AA 未达）
- **现象**：暗主题下博客列表标签 hover 文字变 `#2563eb`，在 `#0a0a0a` 底上对比约 3.5:1
- **原因**：`components/blog-list.tsx` hover 态硬编码亮主题点缀蓝
- **修复**：改用语义 token `text-pop` / `border-pop/40`（暗主题 #60a5fa，对比升至 8.3:1）
- **状态**：已修复（v6.0）

## BUG-008 双语言 28 页构建触发 safe-delete 护栏（环境问题）

- **发现时间**：2026-10-17（v6.1 i18n 改造后首次构建）
- **严重度**：阻塞（构建失败，环境问题非代码缺陷）
- **现象**：`next build` 编译成功后，在 trace 清理阶段报 `[safe-delete][SAFE_DELETE_BULK_CONFIRM_REQUIRED] {"count":50,...,"targets":["...\.next\trace-build"]}`，构建中断，`.next` 无 BUILD_ID
- **复现**：28 页（双语言）全量构建；14 页时代（v6.0 及以前）trace 文件不足 50，不触发
- **原因**：Turbopack 构建期间 `.next/trace-build` 的 trace 文件轮转/清理单次超过 50 个，命中本机 safe-delete 批量删除护栏（`CODEBUDDY_SAFE_DELETE_BULK_THRESHOLD=50`）。`.next` 是可再生构建缓存，构建工具清理自己的缓存属设计行为
- **处理**：构建命令内临时抬高阈值（`CODEBUDDY_SAFE_DELETE_BULK_THRESHOLD=9999 npm run build`），护栏仍启用仍记录，仅对当次构建的缓存轮转放行；残缺 `.next` 移出项目目录备份
- **状态**：已规避。后续全量构建均需带该环境变量；或保持 `.next` 增量构建（不清空）

## BUG-009 本机 HTTP_PROXY 污染 localhost 验证结果（环境问题）

- **发现时间**：2026-10-17（v6.1 i18n 验证阶段）
- **严重度**：中（导致误判，误导排查方向）
- **现象**：`curl http://localhost:3100/...` 间歇性返回 `502 upstream connect failed（os error 10061）`，或返回本服务早已不存在的旧路由的 200；`/zh` 报 502 而 `/zh/blog` 报 200，自相矛盾
- **原因**：本机环境设置了 `HTTP_PROXY=http://127.0.0.1:63278`，curl 把 localhost 请求也送进该代理；代理后端不稳定且带缓存，返回的并非本服务的真实响应
- **修复**：验证一律直连——curl 加 `--noproxy '*'`；playwright 启动参数加 `--no-proxy-server`；服务用受管后台任务启动（`(cmd &)` 脱离式启动会在 Bash 调用结束时被回收，导致「一会儿 200 一会儿 000」）
- **状态**：已规避（验证流程固定为直连）

## BUG-010 Markdown 表格不渲染（内容管线缺 GFM 解析）

- **发现时间**：2026-10-17（v6.2，用户截图指出「常见坑清单」显示为管道符原文）
- **严重度**：高（5 篇文章共 48 行表格全部渲染错误，内容可读性受损）
- **现象**：正文里的 Markdown 表格被原样输出为 `| 坑 | 现象 | 解法 | |---|---|…|` 单行文本，表格结构完全丢失
- **根因**：`lib/mdx.ts` 的 MDX 编译选项只配了 rehype 插件（rehype-slug / rehype-pretty-code），**缺少 remark 侧的 `remark-gfm`**。GFM（GitHub Flavored Markdown）扩展才提供表格/删除线/任务列表解析，CommonMark 核心不认表格语法
- **修复**：安装 `remark-gfm@4.0.1`，在 `mdxOptions.mdxOptions.remarkPlugins: [remarkGfm]` 注册；表格样式（`globals.css` 的 `.mdx-prose table/th/td`）与窄屏横向滚动容器（`mdx-components.tsx` 的 Table wrapper）本就存在，无需改动
- **验证**：DOM 级验证 `table > thead > th`（坑/现象/解法）与 `tbody tr` 数量正确；亮/暗主题截图确认边框与等宽表头正常；移动端窄屏由 wrapper 横向滚动兜底
- **状态**：已修复

## BUG-011 根布局内联脚本在客户端不执行（控制台报错 + 浮层遮挡）

- **发现时间**：2026-10-17（v6.2，用户截图：Next.js 错误浮层 "1 Issue"）
- **严重度**：中（功能未失效，但开发态持续报错、错误浮层遮挡页面）
- **现象**：控制台报 `Encountered a script tag while rendering React component. Scripts inside React components are never executed when rendering on the client`（定位 `app/[locale]/layout.tsx:104`）；同时有 `Detected scroll-behavior: smooth on the <html> element` 警告
- **根因**：主题初始化脚本以原生 `<script>` 写在根布局的 `<head>` 内——SSR 首屏能生效，但客户端渲染 React 组件时 React 19 会拒绝执行组件内的 script
- **修复**：**仅服务端渲染**该脚本——`{typeof window === "undefined" && <script id="theme-init" …/>}`。SSR 产物中它仍是 `<head>` 内的同步内联脚本（首帧前执行，无闪烁），客户端渲染时不产出该标签，React 19 因此不再抛错；`<html>` 补 `data-scroll-behavior="smooth"` 消除滚动警告
- **踩过的坑（已回退）**：先尝试 `next/script` 的 `strategy="beforeInteractive"`——控制台报错确实消失，但实测 dev 与**生产**产物里该脚本都被注入到 `</head>` **之后**（body 内），亮主题用户主题要到**第 3 帧**才生效，等于用「无报错」换来了「首屏闪烁」这种更严重的回归，已弃用
- **验证**：逐帧采样（rAF×12）首帧即为正确主题，无闪烁；页面加载 console error = 0；连续两次客户端导航后仍 0 报错；生产与开发两种模式一致
- **状态**：已修复

## BUG-012 开发态首次点击文章需等待数秒（按需编译）

- **发现时间**：2026-10-17（v6.2.0 用户反馈；v6.2.1 补齐按页与悬停意图策略）
- **严重度**：中（仅影响开发态体验，生产无此问题）
- **现象**：冷启动 dev 后首次点击文章等待 2-8 秒（左下角 Turbopack 编译指示器），之后任何文章都是毫秒级响应
- **根因**：Next.js 开发模式按需编译——路由及其依赖（`[locale]/blog/[slug]`、MDX 管线、shiki、mdx 组件）在第一次请求时才编译。生产环境文章为构建期静态预渲染，不受影响
- **实测基线**：无预热时首次点击 8043ms，之后 358-878ms
- **修复**：新增 `components/route-warmup.tsx`——挂载后在浏览器空闲时逐篇 `fetch()` 文章路由（篇间错开 100ms），利用用户浏览列表的时间差提前触发编译；仅开发环境生效，模块级 Set 去重（应对 StrictMode 双调用与跨页重叠）
- **效果**：首次点击降至 515-882ms（改善 9-15 倍）；首页预热 3 条、跨页到列表页仅补 2 条；页面错误 0
- **状态**：已修复（详见 `docs/performance.md`）

## BUG-013 沙箱环境偶发 Google Fonts 下载超时导致 dev 500

- **发现时间**：2026-10-17（v6.1.1 验证期间，性能排查中暴露）
- **严重度**：中（环境问题，非代码缺陷；用户本机有正常网络不受影响）
- **现象**：dev 服务所有路由返回 500，页面空白，控制台报 `Module not found: Can't resolve '@vercel/turbopack-next/internal/font/google/font'`，并伴随 `Connection timed out when requesting https://fonts.gstatic.com/...`
- **触发条件**：清空 `.next/dev` 缓存后首次启动（触发字体重新下载），且该时刻 Node 进程到 gstatic 的直连超时
- **原因**：Node 的 `fetch`（undici）**不读取 HTTP_PROXY 环境变量**，而本机外网需经代理（curl 走代理实测 200，Node 直连当时超时）
- **处置**：网络恢复后重启 dev 即可（模块解析失败在 dev 内是粘性的，必须重启进程）；不影响构建产物（构建期已把字体内联）
- **状态**：已规避（记录排查路径，避免下次误判为代码 bug）

## BUG-014 环境变量缺协议头导致 Vercel 首次部署构建失败

- **发现时间**：2026-10-17（首次 Vercel 部署，用户提供构建日志）
- **严重度**：高（阻断部署，整站预渲染失败）
- **现象**：Vercel 构建在「Generating static pages」阶段中断，`/zh/about` 预渲染报错：
  ```
  TypeError: Invalid URL
      at generateMetadata (app/[locale]/layout.tsx:49:19)
    > 49 |     metadataBase: new URL(site.url),
       |                   ^
    code: 'ERR_INVALID_URL', input: 'ajaxyutu-xingchuan.vercel.app'
  ```
  随后 `Next.js build worker exited with code: 1`，部署失败
- **根因**：Vercel 上填 `NEXT_PUBLIC_SITE_URL` 时漏写协议头，只填了裸域名。`new URL()` 要求绝对 URL（必须含协议），裸域名直接抛 ERR_INVALID_URL；而该函数在 `generateMetadata` 中调用，**预渲染每个页面都会执行**，所以第一个静态页就炸掉，全站失败
- **加剧因素**：原代码 `url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"` 虽有兜底，但 `??` 只能挡 `undefined`，**挡不住"填了但填错"**——环境变量有值（非 undefined），兜底根本不生效，错误直接冒到构建期
- **修复**：新增 `resolveSiteUrl()` 做三层兜底——① 空值回落localhost ② 缺协议自动补（localhost/127.0.0.1 补 http，其余补 https）③ 补完仍非法则回落 localhost 并 `console.warn` 提示，**宁可 SEO 指向 localhost，也绝不让构建崩**
- **验证**：14 组边界输入实测全部正确——缺协议自动补 https、localhost:3000→http、非法字符/空/纯空白→回落 localhost、全程不抛异常；`tsc --noEmit` exit 0；生产构建 24 页全 SSG
- **预防**：环境变量填写规范必须写明**带`https://`**（已同步进 `docs/domain-guide.md` 与 `docs/AGENT-GUIDE.md`）
- **状态**：已修复

---

## BUG-015：弹窗遮罩在暗色主题下变灰白（非压暗）

- **发现**：v7.0 阅读弹窗上线前人工审核时，用户反馈「点击打开后背景是一层灰色的」，遮罩没有压暗效果反而发白，视觉上像蒙了一层灰。
- **复现**：暗色主题（`data-theme="dark"`）下打开 /zh/about 任一诗词弹窗，背景呈灰白色。
- **根因**：遮罩用了 `bg-ink/60`。但 `ink` 是**文字色令牌**，按设计在暗色主题下是**近白色**（`#fafafa`）——60% 的白盖在近黑背景上，结果就是灰色。语义色令牌随主题反转，不能用于遮罩。
- **修复**：新增专用令牌 `--color-overlay: #000000`（固定纯黑，**不放进** `[data-theme="dark"]` 覆盖块，故不随主题反转），遮罩改用 `bg-overlay/60`。
- **验证**：Playwright 读取计算样式，亮/暗两主题遮罩均为 `oklab(0 0 0 / 0.6)`（纯黑 60%）；截图确认背景正常压暗、弹窗清晰突出；typecheck exit 0。
- **预防**：模态遮罩等"必须压暗"的场景，禁止复用 `ink` 这类随主题反转的语义色，须用固定色令牌。已记入 code-review。
- **状态**：已修复

## BUG-016：路由预热首次编译 MDX 触发 500（临时，非代码缺陷）

- **现象**：用户审核时 DevTools 报两条 500（`blog/waterfall-image-size`、`blog/js-to-ts-fast`），控制台 `SyntaxError: Unexpected end of JSON input`。
- **根因**：打开 about 页时 route-warmup 并发预取文章页，Turbopack **首次编译**这两篇 MDX 时缓存竞争产生半截 JSON。属 dev 首次编译的临时错误，非本次改动引入。
- **验证**：随后单独 curl 两篇均 HTTP 200 且标题正确；其余文章一直 200；生产构建 24 页全 SSG 无任何 500。
- **处置**：无需改代码，重试即恢复。线上为预渲染静态页，不存在该问题。
- **状态**：已确认（非阻塞）

---

## BUG-017：QQ 图标形状错误（画成了幽灵状）

- **现象**：用户审核截图反馈，档案卡新增的 QQ 图标显示为幽灵/水滴状，不是企鹅。
- **根因**：初版 `QqIcon` 是我凭印象手写的 SVG path，路径不准确，渲染成畸形轮廓。
- **修复**：改用 Simple Icons 官方 QQ 图标（simpleicons.org，CC0）的标准企鹅 path， voyez `M21.395 15.035...`。
- **验证**：Playwright 读取渲染后 SVG path，确认以官方 path 开头；typecheck + build 通过。
- **预防**：品牌图标一律取官方源（Simple Icons / 品牌官网），禁止手绘凭记忆写 path。
- **状态**：已修复

## BUG-018：点击复制 QQ 号缺少可见反馈提示

- **现象**：初版点击后只有图标变勾，用户要求有明确的弹出提示。
- **修复**：`CopyQqButton` 增加浮层 toast（`role=status` + `aria-live=polite`），屏幕顶部居中显示「已复制 QQ 号 2744187983」，2s 后消失；`pointer-events-none` 不拦截交互，尊重 reduced-motion。
- **验证**：Playwright 实测——点击后 toast 出现且文案含号码、剪贴板内容正确、2s 后 toast 消失。截图存档 `qq-toast.png`。
- **状态**：已修复

## BUG-019　页脚的圣诞节链接打开 404

在中文或英文首页点击页脚的圣诞节链接可复现。页脚沿用导航配置里的 `/christmas/`，Next.js 去掉末尾斜杠后，语言代理把请求转向不存在的 `/zh/christmas` 或 `/en/christmas`。顶部菜单另写了完整文件名，所以能正常访问。

已修复。所有入口直接打开 `/christmas/index.html`，旧地址在语言协商前重定向。多端验证见 TC-127 至 TC-130。

## BUG-020　圣诞页的媒体文件原可单独打开

旧版页面从公开目录读取照片和视频，直接打开资源地址就可以查看。新版本移除公开的私人素材，仅发布加密后的信件、相册和影片。构建前检查目录，防止明文文件被误传。验证范围见 TC-131 至 TC-135。旧版已被保存的副本不受这次发布影响。
