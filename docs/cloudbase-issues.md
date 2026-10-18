# CloudBase 部署问题记录（未完成，留档）

> **结论先行：本次 CloudBase 部署未成功，已回退到部署前状态。**
> 本文档保留完整的问题记录与踩坑过程，供以后重启该方案时参考，避免重复踩坑。
>
> 记录时间：2026-10-18
> 回退目标：`e92d164`（BUG-014 修复，CloudBase 之前最后一个代码提交）

---

## 一、为什么放弃

用户明确要求回退：「不用那么麻烦，直接回退到部署 CloudBase 之前就好了」。

直接原因：部署后**线上根路径返回 404 页面**，且本地 `npm run dev` 也坏了。

### 根因（两个都是我造成的）

**① 我只验证 HTTP 状态码，没验证页面内容**

```bash
curl -s -o /dev/null -w "HTTP %{http_code}" $URL/
# 返回 200，我据此判定"部署成功"
```

实际返回的**内容是 404 页面**：

```html
<title>404: This page could not be found.</title>
```

某些静态托管把 `404.html` 当默认索引返回，状态码仍是 200。**只看状态码会得到完全错误的结论。**

> 教训：验证必须看内容，至少校验 `<title>` 或关键文案。

**② `DEPLOY_TARGET` 默认值污染了开发模式**

我把 `next.config.ts` 默认设成 `static`（`output: 'export'`），导致：
- `npm run dev` 也走 export 配置 → 根路径无 `index.html` → 本地 404
- export 模式禁用中间件与图片优化，开发体验全面受损

正确做法是**开发模式永远不走 export**，只有生产构建 static 目标才启用。

---

## 二、根路径 404 的技术根因

`out/` 目录结构：

```
out/
├── 404.html
├── zh.html          ← 中文首页
├── en.html          ← 英文首页
└── ...
```

**没有 `index.html`。**

原设计：根路径 `/` 由 `proxy.ts` 中间件接管，按 `Accept-Language` / cookie 协商跳转到 `/zh` 或 `/en`。

静态导出后：中间件失效（Next 官方明确 `output: 'export'` 禁用 middleware），根路径无人接管 → 404。

**修复方向**（未实施）：在 `out/` 放一个 `index.html`，用客户端脚本读 `navigator.language` 后 `location.replace()` 跳转。

---

## 三、HTTP 云函数路线的硬墙（已实测）

如果以后要重启 CloudBase 方案，这两条路已确认走不通：

| 方式 | 限制 | 实测报错 |
|---|---|---|
| **ZIP 上传** | 单包最大 **1.5MB** | `ZipFile 上传不能大于 1.5MB，请使用 COS 上传方式` |
| **COS 上传** | 60 秒超时 | `[nextjs-app] COS 上传超时（60秒）` |

standalone 产物 **78MB**（其中 `node_modules` 67MB），远超两者限制。

**未验证的可行方向**：上传完整项目 + 开启云端自动安装依赖（`--install-dependency true`），这样 `node_modules` 不上传，体积可压到 1.5MB 内。但云端 `npm install` 能否成功未验证。

---

## 四、已定位但未修复的问题

### ① `scf_bootstrap` 路径错误（已修，但云函数路线已弃用）

```sh
# 错误：standalone 平铺后文件在根目录，但脚本写了子目录路径
exec node .next/standalone/server.js
# 报错：Cannot find module '/var/user/.next/standalone/server.js'
```

### ② `HOSTNAME` 被容器注入（已修）

Next.js standalone `server.js` 逻辑：

```js
const hostname = process.env.HOSTNAME || '0.0.0.0'
```

云函数容器会自动注入 `HOSTNAME`（容器主机名），导致服务只绑定该主机名而非所有网卡 → HTTP 网关返回空响应 `443`。

```sh
# 修复：强制覆盖
export HOSTNAME=0.0.0.0
```

本地复现实测：
```
Error: getaddrinfo ENOTFOUND container-abc123
```
加了 `export HOSTNAME=0.0.0.0` 后：`Network: http://0.0.0.0:9000` + `✓ Ready`。

### ③ CLI 3.8.7 参数变化（已适配）

| 旧写法 | 3.8.7 实际 |
|---|---|
| `--path <dir>` | 已改语义为 **HTTP 路由**，部署目录要用 `--dir` |
| `--override` | 改为 `--force` |
| `tcb fn logs` | 已废弃，改用 `tcb logs search --query 'function_name:"xxx"'` |

### ④ Git Bash 路径转换坑（已规避）

```bash
tcb service create -f nextjs-app -p /
# Git Bash 把 / 转成 D:/WorkBuddy/resources/vendor/PortableGit/
# 结果创建出的触发路径是 /D:/WorkBuddy/resources/vendor/PortableGit/
```

解法：`export MSYS_NO_PATHCONV=1`，或用显式参数名 `--service-path "/"`。

### ⑤ Route Handler 不支持静态导出（已适配）

```sh
Error: export const dynamic = "force-static"/export const revalidate
not configured on route "/robots.txt" with "output: export"
```

解法：删除 `app/robots.ts`、`app/sitemap.ts`，改为构建后脚本生成静态文件到 `public/` 或 `out/`。

---

## 五、备案的硬性条件（查官方文档确认）

CloudBase 环境作为 ICP 备案云资源，需**同时**满足：

| 条件 | 说明 |
|---|---|
| 套餐版本 | **个人版及以上**（免费体验版不支持） |
| 剩余有效期 | ≥ 6 个月 |
| 固定 IP | 需开启云托管固定 IP |

当时环境状态：免费体验版 + 6 个月有效期 → **不满足备案条件**。

另：域名实名认证完成后**需等约 3 天**，实名信息才入库工信部，否则管局审核可能失败。

**成本对比**（若重启备案）：
- CloudBase 个人版：19.9 元/月 ≈ 239 元/年
- 腾讯云轻量应用服务器（新用户）：约 88 元/年 ← 更便宜

---

## 六、环境信息（留档）

| 项 | 值 |
|---|---|
| 环境 ID | `xingchuan-d8gbucd9pa0ecb6e8` |
| 地域 | 上海 |
| 套餐 | 免费体验版（2026-10-18 00:44 创建，2027-04-18 到期） |
| 数据库 | PostgreSQL |
| 静态托管地址 | `https://xingchuan-d8gbucd9pa0ecb6e8-1509352791.tcloudbaseapp.com` |
| 云函数地址 | `https://xingchuan-d8gbucd9pa0ecb6e8-1509352791.ap-shanghai.app.tcloudbase.com` |

**DNS 实测**：解析到腾讯云上海境内 IP `124.223.148.238`，**不受 DNS 污染影响**，国内可达。这是该方案唯一被验证正确的部分。

---

## 七、如果以后要重启，建议顺序

1. **先想清楚是否值得**：Vercel 已上线且工作正常，唯一劣势是国内访问需代理。CloudBase 的代价是备案 + 可能每月 19.9 元。
2. **若确定要做**：走「完整项目 + 云端装依赖」的云函数路线，或修好静态导出的根路径 `index.html`。
3. **验证标准**：必须看**页面内容**（`<title>`、关键文案），不能只看 HTTP 状态码。
4. **开发模式**：`next.config.ts` 里用 `process.env.NODE_ENV === "development"` 排除 export，别让 dev 受害。

---

## 相关文档

- `docs/domain-guide.md` —— 域名购买与备案详解
- `docs/AGENT-GUIDE.md` —— 交付规范
- `docs/bugs.md` —— BUG-014（环境变量缺协议头）
- `docs/ci-cd.md` —— Vercel 部署机制（当前生效方案）
