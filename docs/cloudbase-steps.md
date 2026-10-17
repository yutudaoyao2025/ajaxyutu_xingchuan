# CloudBase 部署执行清单（环境已建）

> 环境信息已确定，下方命令可直接复制执行。

## 环境参数

| 项 | 值 |
|---|---|
| 环境名称 | `xingchuan` |
| **环境 ID** | `xingchuan-d8gbucd9pa0ecb6e8` |
| 地域 | 上海 |
| 套餐 | 免费体验版（6 个月，到期 ¥0.00） |
| 数据库 | PostgreSQL |
| 创建时间 | 2026-10-18 00:44 |
| **默认访问域名** | `xingchuan-d8gbucd9pa0ecb6e8-1509352791.ap-shanghai.app.tcloudbase.com` |

### ✅ 域名连通性已实测（2026-10-18）

| 检查 | 结果 |
|---|---|
| DNS 解析 | ✅ `124.223.148.238` / `124.223.146.214` —— **腾讯云上海境内 IP** |
| HTTP 响应 | ✅ `HTTP 404`，耗时 **0.377 秒** |
| 对比 Vercel | ❌ Vercel 域名解析到 Meta IP 段 `2a03:2880:...`（DNS 污染），命令行连不上 |

> 🎯 **结论：CloudBase 域名解析正常、国内可达、速度极快，不受 DNS 污染影响。**
> 当前 404 是正常的——服务尚未部署，执行下方步骤 2-4 后即可正常访问。

---

## 你的问题：默认访问域名在哪查？

**✅ 已生成**：

```
https://xingchuan-d8gbucd9pa0ecb6e8-1509352791.ap-shanghai.app.tcloudbase.com
```

> 说明：域名**按云函数分配**，所以要等 `tcb fn deploy` 执行后才会出现。
> 部署完成后查看路径：
> - 左侧菜单 → **HTTP 网关 → 服务列表**（显示访问路径与所属函数）
> - 顶部环境名旁的 **ⓘ → 基本信息**
> - `tcb service create` 的终端输出

---

## 执行步骤

### 前置：安装 CLI 并登录

⚠️ **在你自己的 PowerShell 里跑**（我的命令行代理不通）。

```powershell
npm install -g @cloudbase/cli
tcb login
```

`tcb login` 会弹浏览器，用腾讯云账号授权。

---

### 步骤 1｜构建（生成 standalone 产物）

```powershell
cd C:\Users\yJH\Desktop\moji-blog

$env:DEPLOY_TARGET="cloudbase"
npm run build
```

⚠️ **构建耗时 4~8 分钟**（Turbopack），耐心等。

---

### 步骤 2｜补齐静态资源

standalone 模式**不会**自动把 `public/` 和 `.next/static/` 复制进去，不补的话头像、图标全404。

**Git Bash 里跑**（脚本是 bash 写的）：
```bash
cd /c/Users/yJH/Desktop/moji-blog
bash scripts/prepare-cloudbase.sh
```

期望输出：
```
[cloudbase] 校验 standalone 产物...
[cloudbase] 复制静态资源...
[cloudbase] 校验 scf_bootstrap 换行符...
[cloudbase] ✓ 准备完成，可执行 tcb fn deploy
```

---

### 步骤 3｜部署云函数

```powershell
cd C:\Users\yJH\Desktop\moji-blog

tcb fn deploy nextjs-app --path . --override -e xingchuan-d8gbucd9pa0ecb6e8
```

>函数名用 `nextjs-app`。若创建函数时选了 Node 运行时，这里会自动沿用。

---

### 步骤 4｜配置访问路由

```powershell
tcb service create -f nextjs-app -p /
```

**执行成功后会打印访问地址**，形如：
```
https://xingchuan-d8gbucd9pa0ecb6e8-1509352791.ap-shanghai.app.tcloudbase.com/
```

🎉 **这个地址不需要ICP 备案，国内可以直接访问。**

---

### 步骤 5｜配置环境变量（重要）

```
控制台 → 云函数 → 函数配置 → 环境变量
```

添加：
```
Key: NEXT_PUBLIC_SITE_URL
Value: https://xingchuan-d8gbucd9pa0ecb6e8-1509352791.ap-shanghai.app.tcloudbase.com
```

⚠️ **必须带 `https://`**，漏了会构建失败（见 `docs/bugs.md` BUG-014）。

⚠️ 这是**构建时**变量，加完要**重新执行步骤 1-3** 才生效。

---

### 步骤 6｜验证清单

打开访问地址，逐项确认：

| 检查项 | 期望 |
|---|---|
| 首页 | 3D 星系正常渲染，暗/亮主题正常 |
| `/zh` `/en` | 中文、英文首页都能打开 |
| `/zh/blog` | 文章列表显示正常 |
| 任意文章页 | MDX 表格正常渲染、代码高亮正常 |
| 头像 / favicon | 正常显示（若404 → 步骤 2 没做） |
| 控制台 | **零报错** |
| 首屏 | 无白屏闪烁 |

**特别测一个：换主题 + 刷新**，确认没有主题闪烁（这是之前修过的 BUG-011，别回归）。

---

## 出问题怎么办

| 现象 | 原因 | 解法 |
|---|---|---|
| `exec format error` | `scf_bootstrap` 是 CRLF | 本项目已用 `.gitattributes` 防住；若仍报错手动确认是 LF |
| 头像/图标 404 | 没跑 `prepare-cloudbase.sh` | 补跑步骤 2 |
| 502 / 白屏 | 端口不是 9000，或 standalone 不完整 | 检查 `scf_bootstrap` 端口 + `.next/standalone/` 内容 |
| 打开很慢 | 云函数冷启动 1-3 秒 | 正常现象；可配定时器预热 |
| SEO 指向 localhost | 环境变量没配或没重新部署 | 重做步骤 5 |

---

## 部署完成后：回到备案

**别忘了**：回ICP 备案页刷新「云资源」下拉框（点 ↻），选这个环境，备案继续往下走。

顺序：
```
CloudBase 部署（本文档）
    ↓
备案页云资源选中该环境 → 提交备案（3-5 + 7-20 工作日）
    ↓
备案通过 → 绑定 ajaxyutu.com
    ↓
更新 NEXT_PUBLIC_SITE_URL=https://ajaxyutu.com 并重新部署
```

⚠️ 备案期间用默认域名对外，不阻塞。

---

## 相关文档

- `docs/cloudbase-deploy.md` —— 原理与配置说明
- `docs/domain-guide.md` —— 域名与备案详解
- `docs/bugs.md` —— BUG-014（环境变量缺协议头）
- `docs/AGENT-GUIDE.md` —— 交付规范
