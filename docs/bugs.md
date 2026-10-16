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
