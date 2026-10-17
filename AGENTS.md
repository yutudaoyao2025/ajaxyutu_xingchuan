# AGENTS.md —— 星川博客开发规范

> 本文件是 AI 协作者与本项目人类开发者的共同约定。任何修改请先读这里。

## 🚦 动手之前

**AI Agent 请先读 [`docs/AGENT-GUIDE.md`](docs/AGENT-GUIDE.md)** —— 里面有完整的交付流程、环境准备命令、CI/CD 机制、版本标签规范（轻量标签会被 `git push --follow-tags` 静默丢弃）、以及本机已知环境坑。

本文件只讲**编码规范**，两者配合使用。

**部署相关**：[`docs/cloudbase-deploy.md`](docs/cloudbase-deploy.md)（国内方案，配置已就绪）、`docs/domain-guide.md`（域名与备案）、`docs/ci-cd.md`（Vercel 方案）。

## 项目一句话

Next.js 16 + React 19 + TypeScript + Tailwind CSS v4 + MDX 的**中英双语**个人博客（站点名「星川」，作者 Ajax玉兔），域名 **ajaxyutu.com**。已接入 GitHub + GitHub Actions CI，**双部署目标**：Vercel（海外备用）+ 腾讯云 CloudBase（国内访问，需 ICP 备案）。远端仓库 `github.com/yutudaoyao2025/ajaxyutu_xingchuan`（Private）。

## 编码约定

- **语言**：UI 文案、注释、文档全部使用简体中文；代码标识符使用英文
- **组件**：默认服务端组件；交互组件显式 `"use client"` 并尽量推到叶子节点
- **样式**：只写 Tailwind 工具类 + `globals.css` 中 `@theme` / `@layer components` 里的语义类；禁止在组件里写大段内联 `style`（动态值除外，如渐变色）
- **设计令牌**：颜色 / 字体 / 圆角 / 动画一律通过 `@theme` 令牌引用（`bg-brand`、`font-mono`、`rounded-card`、`animate-marquee`），禁止散落硬编码色值
- **动效**：统一缓动 `cubic-bezier(0.22, 1, 0.36, 1)`；只用 `transform` / `opacity` 做动画；所有动效必须尊重 `prefers-reduced-motion`
- **类型**：`strict` 模式；数据集中放在 `data/`，通过 `lib/` 读取；禁止 `any`，必要时用 `unknown` + 收窄
- **图标**：使用 `lucide-react`；品牌图标（GitHub 等）用 `components/icons.tsx` 自绘 SVG
- **导入**：一律 `@/` 别名；导入顺序：react/next → 第三方 → `@/components` → `@/lib` → `@/data`

## 目录约定

- 页面只在 `app/` 下创建，一个路由一个文件夹
- 可复用组件放 `components/`，与业务强相关的区块就近放页面文件或按域分文件
- MDX 文章放 `content/posts/`，frontmatter 字段固定为 `title / excerpt / date / tags / featured`
- 文档放 `docs/`，只记录有长期价值的结论，不记录流水账

## 提交规范（Conventional Commits）

```
feat: 新功能     fix: 缺陷修复     docs: 文档
style: 样式      refactor: 重构   perf: 性能
test: 测试       chore: 构建/杂项
```

示例：`feat(blog): 新增文章标签筛选与搜索`

## 质量流程（每个业务模块）

1. 完成后执行 `npm run typecheck` 与 `npm run build`，必须零错误
2. 代码审查 + 业务逻辑审查，结论记录到 `docs/code-review.md` / `docs/logic-review.md`
3. 发现问题记入 `docs/bugs.md`（含复现、原因、修复、状态），修复后更新状态
4. 多端验证（移动 / 平板 / 桌面）记入 `docs/test-log.md`
5. 全部通过后再提交

## 设计红线（AI 味禁令）

- 禁止紫色渐变、玻璃拟誉堆砌、emoji 图标、无意义粒子背景
- 禁止大段 placeholder 文本（lorem ipsum）；内容必须真实可读
- 每个元素都要有存在理由：不能解释作用的元素，删掉

## 后续路线

- [x] 暗色 / 亮色双主题（`data-theme` + 同构 layout effect 防闪烁）
- [x] 中英双语系统（`app/[locale]/` + `proxy.ts` + hreflang/sitemap）
- [x] GitHub 私有仓库 + GitHub Actions CI（见 `docs/AGENT-GUIDE.md`）
- [x] 站点图标与头像替换
- [x] 域名 ajaxyutu.com 已购买（83 元/年，腾讯云）
- [ ] **ICP 备案**（等命名审核 1-2 工作日 → 备案 7-20 工作日）
- [ ] CloudBase 部署（配置已就绪，见 `docs/cloudbase-deploy.md`）
- [ ] 评论 / 点赞等互动能力（服务端 Actions）
- [ ] RSS 订阅、sitemap 索引
- [ ] 简历页 `/resume`
