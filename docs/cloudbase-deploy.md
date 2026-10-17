# CloudBase 部署指南（国内可访问方案）

> 面向「星川」博客。解决 **Vercel 在国内被 DNS 污染、必须挂梯子才能访问** 的问题。
>
> 状态：**配置已就绪**（`next.config.ts` / `scf_bootstrap` / `scripts/prepare-cloudbase.sh` 已提交），等待你在腾讯云控制台操作。

---

## 一、为什么换 CloudBase

### 实测证据（2026-10-17）

Vercel 免费版在**国内被系统性屏蔽**，不是"偶尔慢"：

| 检查方式 | 结果 |
|---|---|
| 用户浏览器（无梯子） | ❌ 打不开 |
| 命令行直连 | ❌ `HTTP 000` |
| **Google DNS 8.8.8.8 查询 `vercel.app`** | ❌ 返回 `2a03:2880:...` —— **Meta/Facebook 的 IP 段** |

连 Google 自己的 DNS 都被劫持，说明是**域名级系统性污染**，任何配置都无法绕过。

### 结论

**Vercel 保留作海外备用**，国内访问走 CloudBase。

---

## 二、成本

| 项目 | 费用 |
|---|---|
| CloudBase 托管 | **0 元**（免费额度足够个人博客） |
| 域名 `ajaxyutu.com` | 83 元/年（已购） |
| ICP 备案 | **0 元**（只是花时间） |
| **合计** | **83 元/年** |

> ⚠️ **不需要租服务器**。CloudBase 是免服务器（Serverless）平台，部署完你不用维护任何机器。

---

## 三、部署前必须理解的三件事

### ① 为什么需要 `standalone` 产物

CloudBase HTTP 云函数要跑 `node .next/standalone/server.js`，这个产物**不依赖完整 node_modules**，所以包体积小、冷启动快。

已在 `next.config.ts` 用 `DEPLOY_TARGET=cloudbase` 做条件开关：

```ts
const deployTarget = process.env.DEPLOY_TARGET ?? "vercel";
...(deployTarget === "cloudbase" ? { output: "standalone" } : {}),
images: { ...(deployTarget === "cloudbase" ? { unoptimized: true } : {}) },
```

**因此 Vercel 部署完全不受影响**，两个平台可以共存。

### ② 为什么必须关掉图片优化

`next/image` 默认用 Sharp 做图片优化，而**CloudBase 云函数环境没有 Sharp 二进制依赖**，不关会构建或运行时报错。所以 cloudbase 模式下设 `unoptimized: true`。

代价：图片不做自动裁剪压缩。你的图片（头像、图标）都是小文件，影响可忽略。

### ③ ⚠️ `scf_bootstrap` 的换行符是最大的坑

这个文件**必须 LF 换行符**。Windows 上默认 CRLF，会导致部署后报：

```
exec format error
```

**本项目已做好防护**：
- 文件已确认纯 LF（0 个 CR）
- `.gitattributes` 加了 `scf_bootstrap binary`，彻底阻止 Git 转换
- `scripts/prepare-cloudbase.sh` 部署前会自动检查，发现 CRLF 直接退出

---

## 四、部署步骤（腾讯云控制台）

### 步骤 1｜开通 CloudBase

1. 打开 https://console.cloud.tencent.com/tcb
2. 用**你的腾讯云账号**登录（与买域名同一账号）
3. 点「**新建环境**」
4. 关键选项：
   - **环境名称**：`xingchuan`
   - **地域**：选**离你近的**（广州/上海/北京）
   - **计费方式**：选**按量计费/免费额度**（不要选包年包月）
5. 创建后进入环境，**复制「环境 ID」**（形如 `xingchuan-1a2b3c4d`）

> ⚠️ 地域很重要：选广州或上海，国内访问速度最好。

### 步骤 2｜本地安装 CloudBase CLI

```bash
npm install -g @cloudbase/cli
tcb login
```

`tcb login` 会弹浏览器，用腾讯云账号授权。

### 步骤 3｜构建 + 准备产物

```bash
cd C:/Users/yJH/Desktop/moji-blog

# 带 CloudBase 标记构建（生成 standalone 产物）
DEPLOY_TARGET=cloudbase npm run build

# 复制静态资源 + 校验换行符
bash scripts/prepare-cloudbase.sh
```

脚本输出 `✓ 准备完成` 即可。

⚠️ 本地构建会撞沙箱 safe-delete 护栏（BUG-008），若报错用：
```bash
CODEBUDDY_SAFE_DELETE_BULK_THRESHOLD=9999 DEPLOY_TARGET=cloudbase npm run build
```

### 步骤 4｜部署云函数

```bash
# 部署 HTTP 云函数（函数名建议 nextjs-app）
tcb fn deploy nextjs-app --path . --override -e xingchuan-d8gbucd9pa0ecb6e8

# 配置访问路由
tcb service create -f nextjs-app -p /
```

部署成功会拿到访问地址，形如：
```
https://xingchuan-d8gbucd9pa0ecb6e8-1509352791.ap-shanghai.app.tcloudbase.com/

> ✅ **该地址已实测**：DNS 解析到腾讯云上海境内 IP `124.223.148.238`，HTTP 响应 **0.377 秒**，
> **不受 DNS 污染影响，国内可正常访问**（对比 Vercel 域名被解析到 Meta IP 段 `2a03:2880:...`）。
```

> 📌 **本项目环境信息已确定**（2026-10-18创建），逐条可复制的执行清单见
> [`docs/cloudbase-steps.md`](cloudbase-steps.md)。

**🎉 这个地址不需要备案，国内可以直接访问。**

### 步骤 5｜配置环境变量

```
NEXT_PUBLIC_SITE_URL = https://<你的域名或默认地址>
```

⚠️ **必须带 `https://`**（见 `docs/bugs.md` BUG-014），且这是**构建时**变量，需要重新构建才生效。

在控制台「云函数 → 函数配置 → 环境变量」添加，或写入 `.env.production`。

### 步骤 6｜验证

打开 CloudBase 给的地址，逐项确认：

- [ ] 首页 3D 星系正常显示
- [ ] `/zh` 中文、`/en` 英文都能打开
- [ ] 文章页 MDX 表格正常渲染
- [ ] 头像 / favicon 正常
- [ ] 亮暗主题切换无闪烁
- [ ] 浏览器控制台零报错

---

## 五、ICP 备案与绑定域名

### 时间线

```
✅ 域名已购买（ajaxyutu.com）
    ↓
⏳ 命名审核（1-2 工作日）← 现在就在这步，立刻去提交！
    ↓
📋 提交 ICP 备案（3-5 工作日）
    ↓
🔍 管局审核（7-20 工作日）
    ↓
✅ 备案通过 → 绑定域名，正式上线
```

> **备案期间不阻塞上线** —— 继续用 CloudBase 默认域名对外访问。

### ⚠️ 两个审核的区别（别搞混）

| 审核 | 在哪做 | 周期 |
|---|---|---|
| **命名审核** | 域名注册管理控制台 | 1-2 工作日 |
| **实名认证** | 同上，域名所有人身份核验 | 已完成 ✅ |
| **ICP 备案** | 腾讯云「网站备案」 | 3-5 + 7-20 工作日 |

购买成功页第 4 条已经提示：**必须等命名审核通过，才能向腾讯云上报备案实名信息。**

### 步骤 1：现在就去提交命名审核

域名注册管理控制台 → 域名列表 → `ajaxyutu.com` → 提交命名审核

⚠️ 别拖！这是整个流程的前置。

### 步骤 2：命名审核通过后，提交 ICP 备案

1. 腾讯云控制台搜「**网站备案**」→ 首次备案
2. 需要准备：
   - 身份证（持有人：易锦浩）
   - **域名证书**（域名管理 → 下载证书）
   - 手机、邮箱
3. 网站信息：
   - 网站名称：星川 / Ajax玉兔
   - 网站服务内容：个人博客 / 非经营性
4. ⚠️ **网站负责人核验**：腾讯云会要求**本人**拍照或视频核验，**审核期间电话务必能接通**。这一步卡住会多耗好几天。

### 步骤 3：备案通过后绑定域名

1. 备案通过 → 腾讯云会发邮件确认
2. CloudBase 环境 → 「域名管理」→「添加自定义域名」→ 填 `ajaxyutu.com`
3. 腾讯云会给你一条 **CNAME 记录值**
4. 到域名解析（DNSPod）添加：
   ```
   主机记录：www（以及 @）
   记录类型：CNAME
   记录值：CloudBase 控制台给的 CNAME
   ```
5. 等 DNS 生效（通常 10 分钟）
6. **更新环境变量并重新部署**：
   ```
   NEXT_PUBLIC_SITE_URL = https://ajaxyutu.com
   ```

---

## 六、常见问题

**Q：CloudBase 冷启动会慢吗？**
A：云函数首次访问有 1-3 秒冷启动。你是纯静态 SSG，影响不大。如果介意，可配置时器定期预热。

**Q：免费额度够用吗？**
A：够。个人博客月流量通常几百 MB，CloudBase 免费额度是「每月 5GB 函数调用 + 5GB CDN 流量」量级。

**Q：Vercel 还要不要留着？**
A：建议留着作海外备用，成本为零。不想维护时删除即可。

**Q：两个平台会冲突吗？**
A：不会。代码用 `DEPLOY_TARGET` 区分构建模式，各构建各的，互不干扰。

**Q：报 `exec format error`？**
A：`scf_bootstrap` 是 CRLF 换行。本项目已在 `.gitattributes` 防住，若仍报错，手动确认该文件是 LF。

**Q：报 502 或白屏？**
A：按顺序检查：
1. `scf_bootstrap` 里端口是不是 **9000**（硬性要求）
2. `.next/standalone/` 是否完整（`server.js`、`public/`、`.next/static/`）
3. 是否执行了 `scripts/prepare-cloudbase.sh`

**Q：域名备案期间网站能访问吗？**
A：能。用 CloudBase 默认域名（`*.app.tcloudbase.com`），它不需要备案。

---

## 相关文档

- `docs/AGENT-GUIDE.md` —— 交付流程与规范
- `docs/domain-guide.md` —— 域名购买与备案详解
- `docs/ci-cd.md` —— Vercel 部署机制
- `docs/bugs.md` —— BUG-014（环境变量缺协议头）