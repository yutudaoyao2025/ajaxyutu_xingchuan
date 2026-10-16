# 亮暗主题问题排查与技术方案

> 版本：v1.0（2026-10-17） · 范围：星川博客（Next.js 16 + Tailwind v4）双主题体系
> 触发：用户反馈「暗主题下选中文字被白色覆盖不可见」，并要求对历史主题问题做一次系统性排查

## 一、过去的问题

### 1.1 本轮爆发的问题

**P-1 暗主题选中态不可见（阻塞级体验缺陷）**

- 现象：暗主题下用鼠标划选任意文字，文字被一块白色底色覆盖后完全消失（白底白字）
- 定位：playwright 双主题实测——暗主题文字计算色 `rgb(250,250,250)`，`--color-brand` 为 `#fafafa`；`app/globals.css:155` 的 `::selection { background-color: var(--color-brand); color: #ffffff }` 中 `color` 硬编码白色，品牌色随主题反转后失去对应关系
- 复现：任意页划选文字，暗主题下不可读，亮主题正常（黑底白字）

**P-2 亮主题用户首屏双闪 + 主题按钮错一帧**

- 现象：localStorage 存储亮主题的用户，每次加载先看到暗主题、再切亮主题（520ms 过渡下非常明显）；主题按钮图标也先显示暗态的太阳图标再纠正
- 根因：`components/theme-provider.tsx` 的「初始化 effect」与「应用 effect」分离——应用 effect 先以旧 state（dark）把 `<html data-theme>` 写成 dark，覆盖掉内联脚本已设好的 light，之后 state 才校正为 light

**P-3 用户主题偏好被篡改（数据缺陷）**

- 现象：StrictMode（开发模式）effect 双跑，旧版「应用 effect」在持久化阶段用旧 state 把 localStorage 的 `moji-theme` 从 light 覆盖回 dark，用户偏好丢失
- 与 P-2 同根：应用 effect 承担了「持久化」职责

**P-4 标签 hover 色对比度不足（无障碍缺陷）**

- 现象：暗主题下博客列表标签 hover 时文字变 `#2563eb`，在 `#0a0a0a` 背景上对比度约 3.5:1，低于 WCAG AA 的 4.5:1
- 根因：`components/blog-list.tsx` hover 态硬编码亮主题点缀蓝，未用随主题反转的 `--color-pop` token

### 1.2 历史问题（考古汇总，均已修复）

以下为 v1「墨蓝」→ v3「科技黑 × 白」重构及 v4.x 打磨期，用户多轮截图反馈并已修复的主题问题：

| 编号 | 问题 | 根因 | 修复 |
| --- | --- | --- | --- |
| H-1 | 选中标签暗主题白底白字看不见 | 选中态 `bg-brand text-white`，brand 暗主题为白 | 固定深蓝 `#2563eb` 底 + 白字（v4.1） |
| H-2 | 关于页亮暗矛盾（一大坨蓝） | 关于页仍用墨蓝渐变装饰 | 改语义色 + 去掉大面积蓝（v4.1/v4.2） |
| H-3 | 亮主题文字看不清 | 纯黑 #000 文字在白底上过硬、灰阶断档 | 亮暗文字色阶分设 zinc（v4.2） |
| H-4 | 项目卡遮背景 | 卡片 `bg-surface/70` 半透明白底在亮主题发灰 | 全透明，仅边框区分（v4.2） |
| H-5 | CTA 亮暗矛盾（黑白渐变Hero） | hero-gradient 跟随 ink，两主题一深一浅但配字不统一 | 固定近黑底 + 白字 + 顶部小蓝线（v4.2） |
| H-6 | MDX 行内代码/表头暗主题不可读 | 硬编码亮色 `#f5f5f5` 底 | `[data-theme="dark"]` 覆盖为 brand-ghost + ink（v2） |
| H-7 | 提示框（callout）暗主题刺眼 | 亮色底 + 深色字直接沿用 | 暗主题三套 callout 覆盖（v2） |
| H-8 | 暗主题滚动条不可见 | 仅定义了亮色 thumb | `[data-theme="dark"]` 覆盖（v2） |
| H-9 | skip-link 暗主题对比不足 | 亮底深字 | 暗主题反转为浅底深字（v2） |

## 二、解决问题的方案

### 2.1 设计原则（先于补丁）

1. **语义 token 驱动，禁止硬编码主题相关色**：所有随主题变化的颜色必须走 `--color-*` 语义变量（`paper/surface/ink/ink-soft/muted/line/brand/pop` 等），由 `[data-theme="dark"]` 统一覆盖
2. **成对出现原则**：任何针对某主题的覆盖（`[data-theme="dark"] ...`）必须有对应主题的默认值；任何 `::selection` 这类浏览器默认样式，颜色必须**成套使用 token**（底用一个、字用另一个），不允许「底随主题、字硬编码」
3. **固定色只用于固定场景**：CTA 常暗底、代码块常暗底、点缀蓝——这些是设计决策，用固定值并注释说明

### 2.2 本轮修复清单

| 问题 | 修复 | 文件 |
| --- | --- | --- |
| P-1 | `::selection` 的 `color: #ffffff` → `var(--color-paper)`：亮=黑底白字、暗=白底黑字，双双 19.8:1 对比 | `app/globals.css` @layer base |
| P-2 | 初始化与主题应用改用 `useIsomorphicLayoutEffect`（客户端首帧绘制前完成校正）；应用 effect 加 `applied` ref 守卫，**首次挂载跳过**——内联脚本已按同一数据源设好 data-theme，旧 state 不再覆盖 | `components/theme-provider.tsx` |
| P-3 | 持久化只保留在 `toggle` 中；`getStoredTheme`/`setItem` 包 try/catch（隐私模式降级） | 同上 |
| P-4 | 标签 hover 的 `#2563eb` 硬编码 → `text-pop` / `border-pop/40` token（暗主题 #60a5fa，对比 3.5:1 → 8.3:1） | `components/blog-list.tsx` |
| 一致性 | 暗主题两处墨蓝时代残留中性化：scrollbar thumb hover `#33487a` → `#525252`；MDX 表头 `#101a2e` → `#171717` | `app/globals.css` |

### 2.3 主题链路（最终架构）

```
layout.tsx <head> 内联脚本          ← 第一道：读 localStorage/系统偏好,预置 data-theme(防首屏闪烁)
        ↓
ThemeProvider useIsomorphicLayoutEffect  ← 第二道:客户端首帧绘制前校正 React state(无闪、图标不错帧)
        ↓
应用 effect(applied ref 守卫)        ← 第三道:state 变化时写 data-theme;首次跳过(不与内联脚本打架)
        ↓
CSS [data-theme="dark"] 覆盖语义变量   ← 第四道:全站 bg-paper/text-ink 等工具类自动跟随
        ↓
three.js scene.setTheme()            ← 第五道:uniform + blending 切换,几何零重建
```

### 2.4 验证方法（可复现）

playwright + headless shell，双 theme context 对照：

1. **选中态实测**：`Range.selectNodeContents` 模拟划选 → 截图比对暗/亮主题下选中文字可读性
2. **计算色采样**：`getComputedStyle` 读取 `--color-brand`、文字色，核对选中配色组合
3. **双闪回归**：localStorage 预置 light → 加载 → 检查 `data-theme` 首帧值（应直接为 light，无 dark 中间态）
4. **对比度核算**：语义色两两组合的相对亮度比（见 §3.3）

## 三、缺陷不足（已知限制）

| 编号 | 限制 | 影响 | 处置 |
| --- | --- | --- | --- |
| L-1 | 主题切换过渡只覆盖 `html/body` 的 `background-color/color`，子元素 border-color 等为瞬时切换 | 切换时有约一帧的「边框先换、底色后换」 | 低。全局 `* { transition }` 性能代价大，不做；后续如需可给关键组件补 transition |
| L-2 | `<meta name="theme-color">` 两个媒体查询并列，无法按 JS 状态动态切换，暗主题用户的首屏地址栏色可能与实际主题不符 | 极低（仅移动端浏览器地址栏） | 记录。需要时可在 apply effect 里同步更新 meta |
| L-3 | `.hero-grid`（白色网格线）没有亮主题版本 | 当前只用于固定暗色封面，安全；若未来挂到亮色表面会不可见 | 已在 CSS 注释声明「仅限暗色表面」。**注意：直接加亮主题黑线版是错的**——文章卡封面是固定暗渐变，黑线会画在暗封面上反而看不见 |
| L-4 | 浏览器默认样式（`::marker` / `caret-color` / `accent-color` / placeholder）未显式定义 | 审计确认当前均跟随系统或 token，无事故 | 保持；新增表单控件时需复查 |
| L-5 | 社交链接（GitHub / Bilibili / 邮箱）仍为占位 | 上线前必须替换真实地址 | `data/profile.ts` 已标注 TODO |
| L-6 | 对比度数据基于当前色板手算，未接入自动化对比度测试 | 改色板时需人工重算 | 后续可在 CI 加 token 对比度断言 |

### 3.3 当前色板对比度实测（相对亮度法）

| 组合 | 亮主题 | 暗主题 |
| --- | --- | --- |
| 主文字 ink / 底色 paper | 16.9:1 ✓ | 16.9:1 ✓ |
| 弱文字 muted / paper | 4.7:1 ✓ AA | 8.1:1 ✓ |
| 点缀蓝 pop / paper | 5.1:1 ✓ | 8.3:1 ✓ |
| 选中态 文字/选中底 | 白 on #0a0a0a = 19.8:1 ✓ | #0a0a0a on #fafafa = 19.8:1 ✓ |

## 四、最终方案

1. **单一数据源**：主题状态只在 `ThemeProvider`；CSS 侧只有 `[data-theme]` 变量覆盖；three.js 侧只有 `setTheme()` uniform 切换。三处各自封闭，不互相读状态
2. **颜色纪律**：主题相关色 100% 走语义 token（本轮已将 `::selection`、标签 hover、scrollbar、表头全部收编）；固定色仅限 CTA/代码块/点缀蓝三类固定场景，且有注释
3. **选中态规则**：`background: var(--color-brand); color: var(--color-paper)` —— 两主题自动反转，无需分支
4. **首屏无闪烁**：内联脚本（预置）+ useIsomorphicLayoutEffect（绘制前校正）+ ref 守卫（不与内联脚本打架），三层各司其职
5. **持久化纪律**：localStorage 只由用户主动 toggle 写入，读取全部容错
6. **验收基线**：双主题截图对照 + 计算色采样 + 选中态实测 + 对比度核算，四项全过才算主题改动完成

---

*相关记录：`docs/bugs.md`（BUG-005/006/007）、`docs/code-review.md`（v6.0 轮次）、`docs/logic-review.md`（v6.0 轮次）、`docs/test-log.md`（v6.0 验证）*
