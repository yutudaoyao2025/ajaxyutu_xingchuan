# AGENT 交付手册 —— 星川博客

> **这份文档写给 AI Agent 看。**
> 人类开发者：如果你让 Agent 帮你改博客，请确保它先读完本文件和 `AGENTS.md`。
> Agent：接到任何任务，先读本文件 → 再读 `AGENTS.md`（编码规范）→ 最后才动手。

---

## 0. 30秒速览

| 问题 | 答案 |
|---|---|
| 项目是什么 | Next.js 16 + React 19 + TS + Tailwind v4 + MDX 的**中英双语**个人博客，站点名「星川」，作者 Ajax玉兔（易锦浩） |
| 代码在哪 | `C:/Users/yJH/Desktop/moji-blog` |
| 远端仓库 | `https://github.com/yutudaoyao2025/ajaxyutu_xingchuan.git`（Private） |
| 怎么发布 | **`git push origin master`**，Vercel 自动部署，**不需要其他命令** |
| CI 是什么 | GitHub Actions，配置文件 `.github/workflows/ci.yml`，push 后自动跑 typecheck + build |
| Node 版本 | **22**（本地 managed：`C:/Users/yJH/.workbuddy/binaries/node/versions/22.22.2-6`） |
| 包管理 | npm，必须用 `npm ci` 而非 `npm install` |
| 语言 | 简体中文（UI 文案 / 注释 / 文档） |

---

## 1. 环境准备（每个新会话第一步）

```bash
# Node 必须在 PATH 里，否则 npm 命令可能调到系统版
export PATH="C:/Users/yJH/.workbuddy/binaries/node/versions/22.22.2-6:$PATH"
node -v   # 应为 v22.x
```

**⚠️ 本机已知环境坑（不要重复踩）**：

1. **`HTTP_PROXY` 会污染本机请求**。测 localhost / github.com 时报 `502upstream connect failed` 时，先
   ```bash
   unset HTTP_PROXY HTTPS_PROXY http_proxy https_proxy
   export NO_PROXY="github.com,localhost,127.0.0.1"
   ```
2. **不要删除 `.next` 目录**。沙箱的批量删除护栏会拦截（`SAFE_DELETE_BULK_CONFIRM_REQUIRED`），且Turbopack 重新构建极慢。如需强制环境变量：
   ```bash
   CODEBUDDY_SAFE_DELETE_BULK_THRESHOLD=9999 npx next build
   ```
3. **不要往 C 盘下载大文件**。用户 C 盘空间敏感。需要的工具优先用既有能力；确实要下载，先问用户并指定非 C 盘路径。
4. **Git Bash 路径转义**：访问 `origin/master:.github/x.yml` 这类含冒号的路径时，加 `MSYS_NO_PATHCONV=1` 前缀，否则报 `Not a valid object name origin\master;...`。

---

## 2. 交付流程（Agent 必须完整走完）

### 标准流程

```
① 读规范 → ② 改代码 → ③ 本地自检 → ④ 评审 → ⑤ 记文档 → ⑥ 提交 → ⑦ 推送 → ⑧ 校验远端
```

### ③ 本地自检（不可跳过）

```bash
npm run typecheck    # 必须 exit 0
npm run build        # 必须零错误，且末尾显示全部路由为 SSG/Static
```

**实测基线**（Node 22 / turbopack）：
- `typecheck`：秒级通过
- `build`：约 **4~6 分钟**，24 个静态页，TypeScript 阶段约 17s

> 建议 `npm run build` 用后台任务跑（`run_in_background`），前台会超时。

### ③-1. 构建被 safe-delete 护栏拦截（高频，务必处理）

**症状**：构建跑到一半直接失败，报错如下：

```
▲ Build error occurred
Error: [safe-delete][SAFE_DELETE_BULK_CONFIRM_REQUIRED] {"count":50,"threshold":50,
"scope":"turn","targets":["C:\\...\\.next\\trace-build"],"targetCount":1}
```

**原因**：Turbopack 构建时会轮转 `.next/trace-build` 缓存目录（删 50 个文件），恰好触发沙箱批量删除护栏的阈值。这是**环境限制，不是代码错误**。

**解法**（加环境变量放行当次轮转后重跑）：

```bash
export CODEBUDDY_SAFE_DELETE_BULK_THRESHOLD=9999
npm run build
```

或单条命令：
```bash
CODEBUDDY_SAFE_DELETE_BULK_THRESHOLD=9999 npm run build
```

**注意**：
- 护栏仍然启用，只放行当次缓存轮转，不会真的关掉保护
- **不要为了绕过它去 `rm -rf .next`**，那样既触发护栏又要花 10+ 分钟重建
- 该问题已在 `docs/bugs.md` 记录为 BUG-008

### ④ 评审要求（用户明确要求，不可偷懒）

每个业务模块完成后必须做：

- **代码评审**：命名、类型安全、可访问性、性能隐患、是否违反设计红线 → 结论写入 `docs/code-review.md`
- **逻辑评审**：业务正确性、边界条件、异常分支、状态流转 → 结论写入 `docs/logic-review.md`
- **Bug 记录**：发现问题记入 `docs/bugs.md`（含复现步骤 / 根因 / 修复方案 / 状态）
- **多端测试**：移动 (390×844) / 平板 / 桌面，结果记入 `docs/test-log.md`

### ⑦ 推送

```bash
git add .
git commit -m "type(scope): 中文说明"
git push origin master
```

**代理环境可能需先unset**：
```bash
export NO_PROXY="github.com"; unset HTTP_PROXY HTTPS_PROXY http_proxy https_proxy
```

### ⑧ 推送后必须校验（关键，不能跳过）

```bash
git ls-remote --heads origin          # 远端 HEAD SHA 是否等于本地 HEAD
git log --oneline -1                  # 确认本地提交内容
```

**打标签后额外校验**：
```bash
git ls-remote --tags origin | grep -v '\^{}' | wc -l   # 应等于 git tag -l | wc -l
```

---

## 3. 版本管理与打标签（⚠️ 高危区）

### 必读：轻量标签会被静默丢弃

```bash
git tag -a v6.3.0 -m "说明"    # ✅ 正确：附注标签
git tag v6.3.0                  # ❌ 危险：轻量标签
```

`git push --follow-tags` **只推附注标签**，轻量标签被**静默跳过、不报任何错**。本项目已有 8 个轻量标签因此丢过一次（v1.0/v2.0/v5.0/v6.0/v6.1/v6.1.1/v6.2.0/v6.2.1）。

**安全推送写法**：
```bash
git push origin master --tags    # 推全部标签，最保险
```
或先自查类型：
```bash
git cat-file -t v6.3.0   # 输出 "tag" =附注（好）；"commit" = 轻量（危险）
```

### 版本号规则（沿用现有历史）

- 小版本：第三位递增 `v6.1.1`（修bug / 小改）
- 功能版本：第二位递增 `v6.2.0`（新功能）
- 大版本：第一位递增 `v7.0`（重构 / 破坏性变更）

### 小版本 vs 大版本

用户明确区分过：**小改动不要当大版本发**。判断标准——
- 只改样式 / 修 bug / 改文案 → 打 `vX.Y.Z` 小版本
- 新增模块 / 重构架构 / 改数据模型 → 才打 `vX.Y.0`

---

## 4. CI 工作流（`.github/workflows/ci.yml`）

| 关卡 | 命令 | 说明 |
|---|---|---|
| ① typecheck | `npm run typecheck` | 最快，失败即停 |
| ② build | `npm run build` | `needs: typecheck`，验证可部署 |
| ③ release |自动 Release | **仅 `v*` 标签触发** |

关键设计（改动时勿破坏）：
- `npm ci` 保证三处依赖版本一致
- `cache: npm` 缓存依赖
- `concurrency` 取消过期构建（私有仓库每月 2000 分钟额度）
- timeout：typecheck 10min / build 20min

**Agent 提问自己**：本次改动会不会让 CI 挂？→ 本地跑一遍那两条命令即可确认。

---

## 5. Vercel 部署

### 发布机制

**不需要任何部署命令**。Vercel 已绑定 GitHub 仓库，push 到 master 即自动构建部署（约 2-3 分钟）。

### 必须配置的环境变量

| 变量 | 值 | 缺失/填错后果 |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | **`https://ajaxyutu.com`**（**必须带 `https://`**） | 缺失 → SEO 指向 localhost；**漏协议头 → 构建直接失败** |

> ⚠️ **填`NEXT_PUBLIC_SITE_URL` 必须带 `https://`**，否则 `new URL()` 抛 `ERR_INVALID_URL`，
> `generateMetadata` 在预渲染每个页面时都会执行 → **第一个静态页就失败 → 整站部署失败**。
> 详见 `docs/bugs.md` BUG-014。（代码已加容错，但请仍按规范填写）

### 已知问题

- **⚠️ 国内访问需 VPN（实测确认 2026-10-17）**：`vercel.app` 在国内被 **DNS 污染**——即使用 Google DNS `8.8.8.8` 查询也返回 Meta 的 IP 段（`2a03:2880:...`），直连 `HTTP 000`。这是系统性屏蔽，**无法通过配置绕过**。
  - 若主要受众在国内 → 应迁移到 **腾讯云 Pages / 阿里云 Pages**（**注意 Cloudflare Pages 在国内也一般**）。本项目是纯静态 SSG（24 页全预渲染），迁移成本极低。
  - 若留在 Vercel → **必须买自有域名并绑定**，可缓解 DNS 劫持，但流量仍走 Vercel 网络，不能保证稳定。
  - 详见 `docs/domain-guide.md` 第七节
- **Node 版本**：Vercel 默认可能不是 22。若构建报语法错误，需在 Vercel Project Settings 里显式设 Node 22。
- **构建命令**：用默认 `npm run build` 即可（已含 `--turbopack`）。

---

## 6. 编码规范摘要

完整规范见 `AGENTS.md`，此处只列Agent 最常踩的：

- 默认服务端组件；交互组件加 `"use client"` 并**尽量推到叶子节点**
- 样式只用 Tailwind + `globals.css` 的 `@theme` 语义类（`bg-brand` / `font-mono` / `rounded-card`），**禁止硬编码色值**
- 颜色令牌分亮/暗两套，**别只用纯黑白**——该用色彩就用色彩
- 动效统一 `cubic-bezier(0.22, 1, 0.36, 1)`，只用 `transform`/`opacity`，尊重 `prefers-reduced-motion`
- `strict` 模式，**禁止 `any`**，用 `unknown` + 收窄
- 图标用 `lucide-react`；GitHub 等品牌图标用 `components/icons.tsx` 自绘（lucide v1 无品牌图标）
- MDX 文章在 `content/posts/`，frontmatter 固定 `title / excerpt / date / tags / featured`
- **MDX 表格必须 `remark-gfm`**（remark 侧插件，CommonMark 核心不识别表格）
- i18n：文案放 `lib/i18n/dictionaries.ts`，用 `Localized<T>` + `pick()`；页面在 `app/[locale]/`
- 路由拦截在 **`proxy.ts`**（不是已废弃的 `middleware.ts`），函数名必须是 `proxy`
- **React 19 客户端组件内禁止 `<script>`**；首屏主题脚本用 `{typeof window === "undefined" && <script/>}` 仅服务端渲染（`next/script` 的 `beforeInteractive` 实际注入 body 会导致首屏闪烁）

### 设计红线（AI 味禁令）

- 禁紫色渐变堆砌、玻璃拟态滥化、emoji 图标、无意义装饰
- 禁 lorem ipsum，**内容必须真实可读**
- 每个元素要有存在理由，说不清作用的删掉
- 字体：标题 Noto Serif SC（宋体），正文 Noto Sans SC，数字/等宽 JetBrains Mono

---

## 7. 换行符规范（`.gitattributes`）

项目已配置：入库统一 LF，图片/字体声明 binary。

- **不要删除或绕过 `.gitattributes`**
- 若遇到 `LF will be replaced by CRLF` 警告，先检查是否误改了 `.gitattributes`
- 修正已入库文件：
  ```bash
  git add --renormalize <文件>
  ```
- 检查换行符状态：
  ```bash
  git ls-files --eol | grep -v "w/lf"    # 输出应只剩二进制文件 i/-text
  ```

---

## 8. 文档索引

| 文件 | 内容 |
|---|---|
| `AGENTS.md` | 编码规范（设计红线、目录约定、质量流程） |
| **`docs/ci-cd.md`** | **CI/CD 详解与排查手册** |
| `docs/i18n.md` | 中英双语系统架构 |
| `docs/performance.md` | 性能优化方案 |
| `docs/performance-case-study.md` | 性能优化教学文档（546 行） |
| `docs/code-review.md` | 代码审查记录 |
| `docs/logic-review.md` | 逻辑审查记录 |
| `docs/bugs.md` | Bug 记录 |
| `docs/test-log.md` | 历次测试记录 |
| `docs/design.md` | 设计文档（v1 历史记录） |
| `docs/3d-design-v2.md` | 3D 星系设计 |
| `docs/theme-dual-mode.md` | 双主题机制 |

---

## 9. Agent 交付前自检清单

提交前逐项确认：

- [ ] `npm run typecheck` 通过
- [ ] `npm run build` 通过
- [ ] 代码评审 + 逻辑评审已做，结论写入 `docs/code-review.md` / `docs/logic-review.md`
- [ ] 新发现的 Bug 记入 `docs/bugs.md`
- [ ] 多端测试结果记入 `docs/test-log.md`
- [ ] 提交信息符合 Conventional Commits
- [ ] 变更已 `git push origin master`
- [ ] `git ls-remote --heads origin` 校验远端 SHA 一致
- [ ] 若打了 tag：确认用 `-a`，且远端 tag 数量与本地一致
- [ ] 提醒用户：Vercel 约 2-3 分钟后自动上线

**没做完上面任何一项，就不要跟用户说"完成了"。**