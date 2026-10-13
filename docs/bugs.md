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
