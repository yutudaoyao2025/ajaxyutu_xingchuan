# CI / CD 维护手册

> 面向「星川」博客上线后的日常维护。回答两个问题：**代码怎么发上去？上线前谁来把关？**

---

## 一、先分清两件事：CD 是发布，CI 是把关

这是最容易混淆的地方，也是本项目的关键设计：

| | 是什么 | 谁来做 | 触发后发生什么 |
|---|---|---|---|
| **CD**（持续部署） | **发布上线** | **Vercel（不是你）** | 你 push 到 master → Vercel 自动检测 → 自动构建 → 自动上线 → 给你一个 URL |
| **CI**（持续集成） | **质量闸门** | **GitHub Actions（本项目 `.github/workflows/ci.yml`）** | 自动跑类型检查 + 生产构建 → 失败就**亮红灯拦住你**，防止坏代码上线 |

**所以"发布最新博客"你不需要任何命令** —— 只要 `git push`，Vercel 自己会发布。

CI 的价值是：**在 Vercel 发布之前，先确认这版代码不会把网站搞崩。**

> 没有 CI 的话，流程是：你 push → Vercel 开始构建 → 构建到一半报 TS 错误 → 部署失败 → 网站还是旧版（勉强可用），但你可能过半小时才发现。
> 有了 CI：push → GitHub Actions 1 分钟内告诉你"类型错了，第 42 行" → 你本地改完再 push。**Vercel 根本不会收到坏代码。**

---

## 二、日常发一版博客的完整流程

假设你写了一篇新文章，想让线上更新：

```bash
# 1. 本地起服务，预览效果
npm run dev

# 2. 确认没问题后，检查工作区状态
git status

# 3. 提交（带上清晰的说明）
git add .
git commit -m "feat(posts): 新增《XXX》一文"

# 4. 打版本标签（重大版本才打，日常可跳过）
git tag -a v6.3.0 -m "v6.3.0 新增技术文章"
git push origin master --follow-tags

# 5. 打开仓库看 CI 是否全绿 → 等 Vercel 自动部署完成
```

**第5 步之后你什么都不用做。** Vercel 会在 2-3 分钟内自动构建上线。

### ⚠️ 关于`--follow-tags` 的坑（本项目真实踩过）

`git push --follow-tags` **只推送"附注标签"（annotated tag），会静默跳过"轻量标签"（lightweight tag）**。

本项目 12 个 tag 中有 8 个是轻量标签，第一次推送时它们被跳过了，GitHub 上版本历史残缺，且**没有任何报错**。

**稳妥做法**：
- 新建版本号时一律用 `git tag -a`（生成附注标签），这样 `--follow-tags` 就能带上；
- 或者干脆用 `git push origin master --tags`（推全部标签），最保险。

**自查命令**（推送后务必执行一次，确认远端和本地一致）：
```bash
git ls-remote --tags origin | grep -v '\^{}'
```
输出行数应等于 `git tag -l | wc -l` 的结果。

---

## 三、CI 配置解读（`.github/workflows/ci.yml`）

### 触发时机

```yaml
on:
  push:
    branches: [master, main]    # 推到主干 → 跑
    tags: ["v*"]                # 打 v 开头的标签 → 跑
  pull_request:
    branches: [master, main]    # 提 PR → 跑
  workflow_dispatch:            # 手动点按钮跑
```

### 三道关卡

| 关卡 | 做什么 | 为什么要这么设计 |
|---|---|---|
| **① typecheck** | `tsc --noEmit` | 最快的错误检测，几分钟就出结果。先跑它，失败就不用浪费时间构建 |
| **② build** | `next build` | 验证这版代码**真的能部署**。`needs: typecheck` 表示类型不过就不构建 |
| **③ release** | 自动生成 Release 说明 | **只有打 `v*` 标签才触发**，给版本写自动发布说明 |

### 关键设计决策

**1. 为什么用 `npm ci` 而不是 `npm install`？**

`npm ci` 严格按`package-lock.json` 安装，**保证本地、CI、Vercel 三处装的是完全相同的版本**。`npm install` 可能偷偷升级某些包，导致"我本地好好的，CI 就崩了"这种灵异问题。本项目的 `package-lock.json` 已入库，所以能用。

**2. 为什么要开缓存？**

```yaml
- uses: actions/setup-node@v4
  with:
    cache: npm        # 缓存 npm 依赖
```
GitHub 官方托管 runner 每次都是干净机器，没缓存要重下几百 MB 依赖。开缓存后第二次跑快几倍。

**3. 为什么要 `concurrency` 取消旧构建？**

```yaml
concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true
```
你连续 push 三次 → 第一次还没跑完的构建**自动取消**，只保留最新那次。GitHub 公开仓库的 Actions 额度有限（私有仓库每月 2000 分钟），不取消的话很容易白烧额度。

**4. Node 版本为什么锁 22？**

本项目 Next.js 16 + React 19 需要较新的 Node。本地开发用 22.22.2，CI 显式锁 `node-version: 22` 保证一致。

---

## 四、加上 Vercel 后的完整链路

```
你在本地写代码
     ↓
git commit + git push
     ↓
   GitHub 收到提交
     ↓
   ┌─────────────────────────┐
   │ GitHub Actions (CI)     │  ← 本项目的 ci.yml
   │ ① typecheck            │     质量闸门：拦错
   │ ② build                │
   └─────────────────────────┘
     ↓ CI 全绿才继续（Vercel 并行收到，但你自己知道是否可信）
   ┌─────────────────────────┐
   │ Vercel (CD)             │  ← Vercel 免费自带，不用写
   │ 自动构建 → 自动部署     │
   └─────────────────────────┘
     ↓
  线上 vercel.app 更新（2-3 分钟）
     ↓
你只需要刷新浏览器
```

**⚠️ 必设的环境变量**（漏了会导致 SEO 失效）：

| 变量 | 值 | 后果 |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://ajaxyutu.com`（**必须带 https://**） | 漏掉则 SEO 指向 localhost；**漏协议头直接构建失败**（见 `docs/bugs.md` BUG-014） |

在 Vercel 控制台：Project → Settings → Environment Variables → 添加。

**⚠️ 国内访问限制（实测 2026-10-17）**：Vercel 在国内被 DNS 污染，不挂代理无法访问 `vercel.app`。详见 `docs/domain-guide.md` 第七节。

---

## 五、常见问题排查

### CI 红灯了但 Vercel 是绿的
说明 Vercel 比你先构建完成（两者并行）。以CI 为准，去Actions 里点开失败的那步看具体报错。

### 我想在本地验证 CI 会过
```bash
npm run typecheck    # 对应 CI 第一关
npm run build        # 对应 CI 第二关
```
两条都通过，CI 必然全绿。

### 不想每次都跑完整 CI
本地开发用 `npm run dev`，不跑构建。Turbopack 按需编译，改哪编译哪，比CI 快得多。CI 只在 push 时跑。

### 构建很慢？
本项目用了 Turbopack。GitHub runner 上完整构建通常 2-5 分钟（本地增量有时反而更慢，因为 Turbopack 增量优化在CI 冷环境下优势不明显）。属正常现象。

---

## 六、相关文档

- `docs/test-log.md` — 历次测试记录
- `docs/code-review.md` — 代码审查记录
- `docs/logic-review.md` — 逻辑审查记录
- `docs/bugs.md` — Bug 记录
- `docs/i18n.md` — 中英双语系统
- `docs/performance-case-study.md` — 性能优化教学文档