# 星川首屏 3D 场景设计方案 v2 —— 「星川 · 知识星系」

> 版本：v2.0(2026-10-14) · 状态：设计中,待实现
> 替代对象：v1 粒子地球(`components/globe-scene.tsx`,参考 zonora 手法)
> 技术栈：Next.js 16 + React 19 + TypeScript + Tailwind v4 + three.js 0.182(**命令式,不用 R3F**)

---

## 1. 概念主题与意义

### 1.1 一句话概念

**「星川 · 知识星系」(The StarRiver Galaxy)**——把"记录学习与成长"这件事本身变成一座肉眼可见的星系：博客主人是星系核，四条旋臂是四大知识领域，旋臂上的每一颗粒子都是一篇笔记/一个被点亮的知识点，星尘是碎片灵感，连线是知识之间的关联。整个星系缓慢自转，就是"持续成长"的隐喻。

### 1.2 叙事映射(为什么这是一个"有意义的空间体")

| 星系元素 | 现实映射 | 叙事含义 |
| --- | --- | --- |
| 星系核(金白色亮核) | 博客主人 / 初心 | 万星围绕"我"的求知欲旋转；无论长多大,核不变 |
| 四条旋臂 | 四大知识领域(默认：前端工程 / 后端与系统 / 算法与数据 / 计算机基础与折腾) | 知识不是一团乱麻,是有结构的引力分布 |
| 旋臂上的星 | 每一篇博客、每一个学会的知识点 | **记录 = 在宇宙中点一颗星**；星球数量随写作增长 |
| 旋臂半径(由内向外) | 时间线：由基础到深入、由过去到现在 | 对数螺旋天然是一条"成长轨迹" |
| 星尘(盘面弥散微粒) | 读过的书、碎片灵感、未成文的思考 | 星尘是星的原料——灵感先于笔记 |
| 近邻连线 | 知识关联 / 触突 | 单独的知识点不值钱,连起来才是体系 |
| 远景恒星 | 更广阔的技术世界与未知 | 学得越多,越能看见黑暗里还有什么 |

### 1.3 为什么选"星系"而不是别的

- 对"记录学习与成长"的代表性：备选方案中，神经突触网络偏 AI 味(且 design.md 红线明确反对),数据结构可视化太工具化、缺情感，星轨/引力场偏抽象。**星系是唯一同时满足"结构美 + 时间叙事 + 情感投射"的形态**——对数螺旋本身就是时间线，"每篇笔记一颗星"让博客从"文章列表"升维成"个人知识宇宙"。
- 文化契合：星川 = 星(星汉灿烂/知识星系) + 川(水利院校的根/川流不息)。银河在地处是水利人的江，在天上是求知者的星图——"天上一条河，地上一条河"，既是江西水利电力大学子的身份印记，也是"持续成长"的隐喻。黑白基底 + 彩色星点，天然高级、天然反 AI 味。
- 数据驱动预留(v3 故事)：未来可从 `content/` 读取真实文章数据驱动旋臂粒子——**每篇博客是星系里哪一颗星,可以指给面试官看**。这是 v1 粒子地球给不了的叙事深度。
- 视觉酷炫度：螺旋盘 + 多色旋臂 + 闪烁 + 色彩流动，360° 旋转任何角度都有信息量，不会像球体那样"转到背面就空"。

---

## 2. 视觉结构(three.js 具体元素)

### 2.1 场景层级总览

```
Scene
├─ tiltGroup            // 固定俯仰倾斜:rotation.z = -0.32, rotation.x = 0.18(电影感 3/4 视角)
│  └─ spinGroup         // 自转 + 用户拖拽 + 惯性(rotation.y / rotation.x)
│     ├─ corePoints     // 星系核:~400 点,金白色,大尺寸,集体缓脉冲
│     ├─ coreGlow       // 1 张 glow Sprite(Canvas 径向渐变纹理),暖白,软光晕(不用 Bloom)
│     ├─ armPoints      // 四条旋臂:4×2400 点(桌面),ShaderMaterial 闪烁+变色
│     ├─ dustPoints     // 星尘:3000 点(桌面),盘状弥散,低透明度
│     ├─ farStars       // 远景恒星:1200 点(桌面),球壳 9–16,白/灰
│     └─ linkLines      // 近邻连线:≤260 段 LineSegments,同旋臂内最近邻,极淡
└─ camera               // 球坐标(fixed phi=0.26, theta=0, radius 动画),PerspectiveCamera fov 50
```

初始构图：camera 位于 `(0, 0.26·r, r)`(r 默认 7.0),`lookAt(0, 0.05, 0)`;星系直径约 7.2(臂端 r≈3.6),桌面端完整入画,移动端自然裁切(星系是"天空",裁切=沉浸)。

### 2.2 旋臂几何(核心数学)

对数螺旋，每臂独立：

```
r(θ) = 0.50 · e^(0.22·θ) · 2.8        // θ ∈ [0.5, 4.2] → r ∈ [1.55, 3.62]
armBaseAngle = armIndex · (π/2)        // 四臂正交
θ_particle = lerp(θMin, θMax, pow(random, 0.85))   // 幂次分布:核密臂端疏
perpendicular = gauss(0, 0.055 + 0.09·t)           // t = (r-rMin)/(rMax-rMin),臂向外张开
y          = gauss(0, 0.045 + 0.05·sin(π·t))       // 盘厚:核薄、腰厚、缘稍薄
逃逸粒子   = 12%:均匀分布于盘内 r ∈ [0.6, 4.2],散布 ×2.5(场星,避免旋臂过于"干净")
```

- 每臂 2400 点(桌面)/ 1600(中端)/ 1000(移动),`t` 用于颜色渐变(见 §4)。
- 25% 粒子标记为"亮星"：`aSize ×2.2`、闪烁周期更长(`aSpeed ×0.6`),模拟星座中的亮星。

### 2.3 星尘 / 远星 / 连线

| 层 | 桌面点数 | 分布 | 说明 |
| --- | --- | --- | --- |
| 星尘 dustPoints | 3000 | 盘内 r ∈ [1.0, 4.6] 幂律分布,σ_y ∈ [0.18, 0.35] | 蓬松星云片;多为中性白,25% 弱染色 |
| 远景恒星 farStars | 1200 | 球壳 r ∈ [9, 16] 均匀随机方向 | 白/灰,小点,独立慢闪烁 |
| 核心核 corePoints | 400 | 双球壳:60% r=0.18(紧核) + 40% r=0.40(晕) | 金白,`aSize` 2.2–4.0,集体脉冲 |
| 连线 linkLines | ≤260 段 | 同旋臂内采样点找 1 个 ≤0.55 单位的最近邻 | 顶点色取两端混合,alpha 沿线衰减 |

### 2.4 材质与混合策略

- **暗主题**：所有 Points 用 `ShaderMaterial` + `AdditiveBlending`,`depthWrite:false`,`transparent:true`。加法混合让重叠处自然增亮,星点有"发光"感。
- **亮主题**：同一 shader,仅切换 `blending = NormalBlending` + 更新颜色 uniform;粒子为"纸上墨点",靠 shader 软圆遮罩保证边缘不发虚。
- **Glow Sprite**：程序生成 128×128 Canvas 径向渐变纹理(`#FFDF9E` → 透明),`SpriteMaterial({map, transparent, depthWrite:false, opacity: 0.5})`,暗主题 opacity 0.5 / 亮主题 0.28(暖金晕)。**全场景唯一光源感来源,刻意不上 UnrealBloomPass**(性能 + 避免 AI 味光污染)。
- 圆形点片元：`gl_PointCoord` 距中心距离做 `smoothstep` 软边 + 轻微中心权重,无需贴图。

---

## 3. 交互规格(全部具体数值)

### 3.1 拖拽旋转(带阻尼惯性)

| 项 | 值 | 说明 |
| --- | --- | --- |
| 灵敏度 | 0.005 rad/px | 横向拖动 200px ≈ 57° |
| 纵轴钳制 | `rotX ∈ [-0.9, +0.9]` rad(±51°) | 防止翻越极点看穿盘底 |
| 纵轴跟随 | `rotX += (targetRotX - rotX)·(1 - e^{-8·dt})` | 较快回弹跟随,k=8 |
| 释放惯性 | `v *= e^{-2.6·dt}` | 指数阻尼,帧率无关;60fps 时每帧 ×0.958,约 0.9s 停 |
| 自动旋转回归 | `v += (vBase - v)·(1 - e^{-1.2·dt})` | 惯性衰减后**平滑回归**基础自转,不是硬停 |
| 基础自转 | `vBase = 0.055 rad/s` | 360° ≈ 114 秒,缓慢 |
| delta 钳制 | `dt = min(realDelta, 0.1)` | 切标签页回来不跳变 |

实现：`pointerdown/move/up` 手写(不用 OrbitControls——OrbitControls 的阻尼/钳制/滚轮语义与"点击进沉浸"的点击判定打架,手写 ~80 行完全可控)。`touch-action: pan-y`(移动端只让横向主导手势旋转,纵向滑动交给页面滚动)。

### 3.2 滚轮缩放(限定范围)

| 项 | 值 |
| --- | --- |
| 相机距离范围 | `distance ∈ [3.2, 9.5]`,默认 `7.0` |
| 缩放步进 | `target += deltaY·(deltaMode===1 ? 16 : 1)·0.0011` |
| 平滑跟随 | `distance += (target - distance)·(1 - e^{-7·dt})` |
| 启用条件 | Hero 可见率 ≥ 0.55(IntersectionObserver);否则 wheel 放行给页面 |
| 边界放行 | 到达 min/max 后(带 0.15 滞后),后续 wheel 不再 preventDefault,交还页面滚动 |
| 触屏 | 双指 pinch:两指中心距变化 × 0.005 映射到 target,同样钳制 |

### 3.3 左键点击 → 沉浸式欣赏

**点击判定**(与拖拽区分)：`pointerup` 时位移 < 6px 且时长 < 350ms 且 `button === 0`。

**进入行为**：
1. `<html>` 加 class `galaxy-immersive` → CSS 退场：`site-header / site-footer / 滚动提示` opacity→0 + `pointer-events:none`;Hero 文字 opacity→0.12(0.6s 过渡);`body { overflow: hidden }` 锁页面滚动;暗角增强(`::after` radial 0→0.55)。
2. 相机推近：`target = 3.6`(e^{-7·dt} 平滑,约 0.5s 到位)。
3. 自转加速 ×3.2:`vBase → 0.176 rad/s`(36s/圈)。
4. 自动漫游:相机球坐标叠加 Lissajous 偏移——`theta += sin(0.07t)·0.20`,`phi = 0.26 + cos(0.05t)·0.05`,周期约 90s,极慢。
5. HUD 提示(等宽小字,opacity 0.55,4s 后淡出)：`DRAG 旋转 · WHEEL 缩放 · ESC 退出`。

**退出**:`Esc` 键、或再次点击画面、或点 HUD 上的"退出"按钮 → 全部状态还原(距离 7.0、自转 0.055、移除 class、恢复滚动)。

> 不用 Fullscreen API:浏览器权限摩擦大、移动端支持差;用"隐藏 UI + 推镜 + 漫游"达到同等沉浸感,零权限成本。

### 3.4 idle 行为

- 任意指针/wheel/键盘交互后 **6 秒**无操作 → idle:`v` 回归 `vBase`、相机 theta/phi 缓回默认、残余惯性衰减完毕。
- `visibilitychange` 回到可见时重置 idle 计时(避免回来瞬间动画跳变)。
- Hero 不可见(IO < 10%)→ 暂停渲染循环(见 §6)。

---

## 4. 配色渐变方案(黑白基底 + 多彩点缀)

### 4.1 配色哲学

**黑白是纸与墨,彩色是星。** 亮主题 = 纸上墨点(深色粒子 on `#F4F6F9` 纸面),暗主题 = 夜幕星点(发光粒子 on 近黑)。彩色只出现在旋臂(≤35% 粒子面积),且全部低饱和、无荧光、无跨色相彩虹渐变。**四个色相对应四个知识领域——颜色本身携带信息,不是装饰。**

### 4.2 暗主题(默认,背景 `#060709`)

| 角色 | Hex | HSL | 用途 |
| --- | --- | --- | --- |
| 背景 | `#060709` | 220°, 20%, 3% | 近黑微冷,不用纯黑(#000 在 OLED 上糊) |
| 星系核 | `#FFE3A6` | 40°, 100%, 80% | 暖金白亮核;亮核中心 `#FFF6E3` |
| Glow 晕 | `#FFDF9E` | 38°, 100%, 78% | Sprite 径向渐变到透明,opacity 0.5 |
| 旋臂 1 · 前端工程 | `#3FC5B4` | 171°, 52%, 53% | 青 |
| 旋臂 2 · 后端与系统 | `#9184E8` | 249°, 68%, 72% | 紫(低饱和点缀,非渐变主视觉,见 §8.3) |
| 旋臂 3 · 算法与数据 | `#55B877` | 146°, 44%, 54% | 绿 |
| 旋臂 4 · 基础与折腾 | `#E2963A` | 36°, 72%, 55% | 橙金 |
| 星尘 | `#DDE3EC` | 216°, 24%, 89% | 中性冷白,alpha 0.10–0.22 |
| 远景恒星 | `#F5F7FA` | 210°, 29%, 97% | alpha 0.35–0.70 |
| 连线 | 两端点混合 | — | alpha ≤ 0.14 + 微脉冲 |
| 暗角 | radial `rgba(6,7,9,0)` → `rgba(6,7,9,0.5)` | — | 保 Hero 文字对比度 |

**臂内渐变规则**：`base = mix(核色 #FFE3A6, 臂色, smoothstep(0.08, 0.85, t))`(t=归一化半径)——**核端暖金、臂端领域色**,一条旋臂就是一次"从初心到专业"的渐变。

**色彩流动(渐变韵律)**：每粒子预计算第二色 stop `colorB = hue(+24°), L(+4%)`：

| 臂 | colorA | colorB |
| --- | --- | --- |
| 前端 | `#3FC5B4` | `#56DCC6` |
| 后端 | `#9184E8` | `#A79BF2` |
| 算法 | `#55B877` | `#6ECD8C` |
| 折腾 | `#E2963A` | `#F2AC57` |

shader 中 `flow = 0.5 + 0.5·sin(uTime·0.045 + uSpin·0.35 + aPhase·0.6)`,`finalColor = mix(colorA, colorB, flow·0.65)`——周期约 140s,**颜色同时随时间与旋转角度缓慢流动**(满足"旋转过程中粒子逐渐改变自身颜色")。 flow 幅度只有 0.65,且停在中间调的观感是和谐的。

### 4.3 亮主题(背景 `#F4F6F9`,复用 design.md `--color-paper`)

同色相、L 从 ~52% 压到 ~28%(纸上墨点需要的是浓度不是亮度)：

| 角色 | Hex | HSL |
| --- | --- | --- |
| 背景 | `#F4F6F9` | 210°, 24%, 96% |
| 星系核 | `#7C5E10` | 45°, 72%, 27% |
| Glow 晕 | `#E8C96A` → 透明,opacity 0.28 | 46°, 70%, 65% |
| 前端(青) | `#0F7A6C` | 170°, 78%, 27% |
| 后端(紫) | `#5040B0` | 249°, 44%, 46% |
| 算法(绿) | `#1E7A46` | 146°, 59%, 29% |
| 折腾(橙金) | `#96590B` | 38°, 87%, 31% |
| 星尘 | `#8B96A8` | 218°, 13%, 61%,alpha 0.16–0.28 |
| 远景恒星 | `#4A5568` | 218°, 17%, 31%,alpha 0.30–0.55 |
| 连线 | `#A9B2C0`,alpha ≤ 0.10 | — |

亮主题核端混色改为 `mix(#7C5E10, 臂色, smoothstep(...))`,其余规则完全同构。所有亮主题臂色对 `#F4F6F9` 对比度 ≥ 4.5:1。

### 4.4 规避 AI 味的六条纪律(硬约束)

1. **面积纪律**：彩色粒子(四臂)占比 ≤ 35%;任何单一色相可见面积 < 15%;其余必须是白/灰/墨。
2. **饱和上限**：暗主题点缀色 S ≤ 72%、L ∈ [45%, 58%];禁用 `#00FFFF` / `#FF00FF` / 荧光绿一类。
3. **渐变纪律**：只允许①同色相 L 渐变、②双 stop 慢速交叉(§4.2);**禁止跨色相彩虹渐变、禁止紫色大面积渐变**(design.md 红线:反的是"紫色渐变主视觉",v2 的紫色是单臂低饱和点缀,用户需求优先,已在此明确边界)。
4. **发光纪律**：全场景仅核心 1 张 glow;粒子发光靠加法混合本身;不上 Bloom、不加第二光源、不加镜头光晕。
5. **动效纪律**：慢(≥100s/圈)、阻尼单调递减、无弹跳;闪烁幅度 ≤ alpha ±45%;色彩流动周期 ≥ 120s。
6. **排版优先**：场景永远在文字下层;暗角保证对比;沉浸模式文字退场是用户主动选择,可随时 Esc 返回。

---

## 5. three.js 0.182 命令式实现要点(不用 R3F)

### 5.1 模块结构(建议文件布局)

```
lib/galaxy/
├─ palette.ts          // 双主题色板(§4 全部 hex 常量化)+ hueShift 工具
├─ shaders.ts          // 顶点/片元 GLSL 字符串(见 §5.3)
├─ geometry.ts         // 旋臂/星尘/远星/核 BufferGeometry 生成 + 近邻连线计算
├─ scene.ts            // GalaxyScene 类:init/dispose/render loop/交互/自适应降级
components/
├─ galaxy-scene.tsx    // "use client",useEffect 挂载 GalaxyScene,清理 dispose
├─ galaxy-scene-wrapper.tsx  // 复用 v1 模式:dynamic ssr:false + WebGL 检测 + reduced-motion → 静态兜底
```

### 5.2 BufferGeometry 属性表(Points 通用)

| 属性 | 类型 | 含义 |
| --- | --- | --- |
| `position` | vec3 | 世界坐标 |
| `aArm` | float | 0–3=旋臂号;4=星尘;5=远星;6=核 |
| `aT` | float | 归一化半径(核端混色用) |
| `aPhase` | float | `[0, 2π)` 闪烁相位 |
| `aSpeed` | float | 0.4–1.8 闪烁角速度(亮星 ×0.6) |
| `aSize` | float | 基准大小 = 目标CSS像素 × 7/450(基准距离 7,见 §5.4) |
| `aAlpha` | float | 基准不透明度 |

主题切换不改 geometry:颜色由 shader 从 `uArmColors[4] / uArmColorsB[4] / uCoreColor / uDustColor / uFarColor` uniform 数组实时计算,切主题只更新 uniform + `material.blending`,**零重建成本**。

### 5.3 Shader 要点(GLSL 字符串,`ShaderMaterial`)

顶点着色器核心：

```glsl
attribute float aArm, aT, aPhase, aSpeed, aSize, aAlpha;
uniform float uTime, uSpin, uScale /* = drawingBufferHeight*0.5 */;
uniform vec3 uArmColors[4], uArmColorsB[4], uCoreColor, uDustColor, uFarColor;
varying vec3 vColor; varying float vAlpha;

void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float dist = max(0.1, -mv.z);

  // 1) 颜色:核端 → 臂端 渐变(臂内);尘埃/远星/核 取 uniform
  int arm = int(aArm + 0.5);
  vec3 cA = (arm < 4) ? mix(uCoreColor, uArmColors[arm], smoothstep(0.08, 0.85, aT)) : uDustColor;
  vec3 cB = (arm < 4) ? mix(uCoreColor, uArmColorsB[arm], smoothstep(0.08, 0.85, aT)) : uDustColor;

  // 2) 色彩流动:随时间 + 旋转角度 双驱动(§4.2)
  float flow = 0.5 + 0.5 * sin(uTime * 0.045 + uSpin * 0.35 + aPhase * 0.6);
  vColor = mix(cA, cB, flow * 0.65);

  // 3) 闪烁
  float tw = 0.55 + 0.45 * sin(uTime * aSpeed + aPhase);

  // 4) 尺寸(uScale = drawingBufferHeight*0.5 → device px)
  gl_PointSize = clamp(aSize * uScale / dist, 0.5, 12.0);
  gl_PointSize *= 0.78 + 0.4 * tw;

  // 5) 透明度:闪烁 × 深度衰减(9→17 淡出,替代 Fog)
  float depthFade = 1.0 - smoothstep(9.0, 17.0, dist);
  vAlpha = aAlpha * (0.55 + 0.45 * tw) * depthFade;
  gl_Position = projectionMatrix * mv;
}
```

片元着色器核心(软圆点,无贴图)：

```glsl
varying vec3 vColor; varying float vAlpha;
uniform float uOpacity; // 全局(淡入/主题/降级)
void main() {
  float d = length(gl_PointCoord - 0.5);
  float mask = smoothstep(0.5, 0.12, d);       // 软边
  float core = smoothstep(0.30, 0.0, d);       // 中心微加浓
  float a = vAlpha * mask * uOpacity;
  if (a < 0.01) discard;
  gl_FragColor = vec4(vColor * (0.85 + 0.3 * core), a);
}
```

- 不用 three 内置 `color` attribute / `vertexColors`,全走自定义 attribute,避免与 ShaderMaterial 预处理宏纠缠。
- `AdditiveBlending`(暗)/ `NormalBlending`(亮);一律 `depthWrite:false, transparent:true`。

### 5.4 点大小基准(重要,易错)

`gl_PointSize` 单位为设备像素。约定 `aSize = 目标CSS像素 × 7 / 450`(450 = 900px 视口高的一半,7 = 基准相机距离),配合 `uScale = drawingBufferHeight × 0.5`,任意距离下 CSS 像素 = `aSize × 450 / dist`,衰减物理正确。参考值:臂星 1.4–2.6px(亮星 4px)→ `aSize` 0.022–0.040(亮星 0.062);星尘 0.8–1.5px → 0.012–0.023;远星 0.7–1.3px;核 2.2–4.0px。

### 5.5 渲染循环与事件

- 自渲染循环:`requestAnimationFrame`,`dt` 钳制 0.1;`renderer.render` 前更新 `uTime`(累计秒)与 `uSpin`(累计自转弧度)。
- 事件全部手写挂在 hero 容器:`pointerdown/move/up/cancel`、`wheel`(`{passive:false}`,按 §3.2 条件 preventDefault)、`keydown`(Esc,挂 window)、`resize`(debounce 150ms,更新 `uScale`、camera aspect、`renderer.setSize`)。
- 点击 vs 拖拽:如 §3.3 阈值;`pointerdown` 时 `setPointerCapture`,保证移出画布也能收到 up。
- **暂停策略**:`document.visibilitychange` 隐藏 → 停 rAF;IO 观察 hero,可见率 <10% 停 rAF;回到可见重置计时。
- 清理:`cancelAnimationFrame` + `geometry/material.dispose` + `renderer.dispose()` + 移除全部监听 + 移除 canvas。
- `WebGLRenderer({alpha:true, antialias:false, powerPreference:'high-performance'})`;点状渲染无需 MSAA,软边由 shader 出。
- `dpr = min(devicePixelRatio, 1.75 桌面 / 1.4 移动)`,`renderer.setPixelRatio`。

### 5.6 粒子预算与 draw call

| 档位 | 触发条件 | 臂 | 星尘 | 远星 | 核 | 连线 | 合计点数 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 高 | 桌面(dpr≤2, cores≥8) | 4×2400 | 3000 | 1200 | 400 | 260 | ~14,200 |
| 中 | 中端 / dpr>2 | 4×1600 | 1800 | 800 | 300 | 160 | ~9,500 |
| 低 | 移动 / cores≤4 | 4×1000 | 1000 | 450 | 250 | 0 | ~5,700 |

Points 是批渲染,实际 draw call ≈ 5(4 层 Points + 1 LineSegments + 1 Sprite)。**自适应降级**:每 120 帧统计帧时间,中位数 > 20ms → dpr 降到 1.25,仍超 → 关色彩流动(`uFlow×0.3`)、隐藏星尘层。

---

## 6. 性能与可访问性

### 6.1 prefers-reduced-motion

- 命中时走静态兜底(v1 的 `GlobeFallback` 静态 SVG 已实现,直接复用)——**不是降级动画,是降级到海报帧**:一帧精心构图的星系(自转相位取 1.6rad、闪烁相位取中间值)。
- 若选择"保留可交互静态版":冻结 `uTime`(固定值)、`vBase=0`、无惯性(拖拽直接旋转 + e^{-8·dt} 跟随)、无漫游;仅渲染脏帧(拖拽/缩放后 render 一次)。
- WebGL 不可用(预览面板/禁硬件加速)→ 同样静态 SVG 兜底,首屏不空白(沿用 v1 的 `isWebGLAvailable` + `dynamic(ssr:false)` 挂载壳)。

### 6.2 其他可访问性

- Canvas `aria-hidden="true"`(纯装饰,所有信息在 DOM 文字里,无信息丢失)。
- 沉浸模式可用键盘退出(Esc);进入/退出不劫持 Tab 焦点顺序(仅视觉退场 + `overflow:hidden`)。
- 闪烁频率 ≥ 0.4 rad/s(最慢约 15s 周期),无高频频闪;色彩流动周期 ≥120s,远离光敏风险区间。
- 动效全部 transform/opacity(three 内部即 GPU 侧),无布局抖动。

---

## 7. 其他页面的克制氛围背景:「静默星尘」

同一个 `GalaxyScene` 类,`preset: 'ambient'` 参数化复用——**首页绚烂、内页克制**形成节奏对比：

| 档位 | 页面 | 内容 | 透明度 | 自转 | 禁用项 |
| --- | --- | --- | --- | --- | --- |
| L1 | 博客列表 / 项目 / 关于 | 星尘 900 + 远星 320 + 单色"螺旋暗示" 400(缩到 40%) | ≤ 0.32 | 260s/圈 | 彩色臂色、连线、核 glow、闪烁变色、交互 |
| L2 | 文章详情页 | 星尘 500 + 远星 220 | ≤ 0.20 | 300s/圈 | 同上,且粒子再减半(移动端) |

- **颜色纪律**:ambient 模式只用中性白/灰/墨(**不用四臂彩色**)——避免与正文争夺注意力,也避免"每页都在开派对"的廉价感。
- `position: fixed; inset: 0; pointer-events: none; aria-hidden; z-index: 0`(内容 `z-index: 1`),正文区域背后始终有一层"纸纹星空"。
- IO 不可见即暂停;WebGL 不可用降级为 CSS `radial-gradient` 星点(纯装饰)。
- 动画只剩 alpha ±20% 微扰与极慢自转——读 10 分钟文章,背景几乎"静止但有呼吸"。

---

## 8. 与 zonora 粒子地球的差异化

| 维度 | zonora 参考实现 | 星川 · 知识星系 |
| --- | --- | --- |
| 空间形态 | 斐波那契球面 2800 点 + 线框球 + 单 torus 环 | 对数螺旋盘(4 臂)+ 星系核 + 星尘层 + 近邻连线;有"厚度—盘面—纵深"三层空间 |
| 叙事 | 无(装饰性地球) | 知识宇宙:核=自我,臂=学科,星=笔记,连线=知识关联;**可数据驱动(每篇博客一颗星)** |
| 色彩 | 单色靛蓝系(`#6366f1/#818cf8/#a5b4fc`) | 黑白基底 + 四领域点缀色(青/紫/绿/橙金)+ 金核;色彩随位置(核→臂)与时间(140s 周期)流动 |
| 动效 | 鼠标位置视差 lerp(被动跟随) | 拖拽惯性(指数阻尼 e^{-2.6dt})+ 回归式自动旋转 + 滚轮缩放 + 点击沉浸漫游 |
| 着色 | `PointsMaterial` 固定尺寸固定色 | `ShaderMaterial`:逐粒子闪烁相位、色彩流动、深度衰减、软圆点、双主题 uniform 切换 |
| 交互深度 | 仅视差 | 拖拽/缩放/沉浸三态 + idle 回归 + IO 滚轮移交 |
| 框架 | R3F(`@react-three/fiber`) | 纯命令式(符合 v2 约束;`lib/galaxy/scene.ts` 框架无关,React 只负责挂载/卸载) |
| 文化气质 | 通用科技风 | 星(星汉灿烂)× 川(水利之根),编辑感、反模板 |

**为什么更适合星川**：zonora 的地球回答的是"这是什么"(一个好看的球);星川星系回答的是"这是谁的知识宇宙"——对一个用博客记录学习成长的 CS 学生,后者才是首屏应该讲的故事,而且给面试提供了"设计决策 + 数据驱动 + 性能治理"的完整叙事链。

---

## 9. 创新评估

### 9.1 亮点

1. **叙事驱动形态**:螺旋=时间线、臂=学科、星=笔记,"有意义的空间体"落到每一层几何,而非事后贴故事。
2. **双主题同构**:暗=夜幕星点(加法混合)、亮=纸上墨点(正常混合),同一份 shader 两套 uniform;"星川"的意象(星与河)在两个主题都成立。
3. **回归式惯性**:`v += (vBase - v)·(1-e^{-k·dt})`——甩完星系不是死停,而是"重新开始生长",手感与叙事同构。
4. **点击沉浸零权限**:不用 Fullscreen API,CSS class 退场 UI + 推镜 + Lissajous 漫游,移动端同样成立。
5. **双驱动色彩流动**:`sin(uTime + uSpin + phase)`——颜色同时被时间和旋转推动,"旋转中逐渐变色"是字面落实。
6. **性能治理成体系**:三档预算 + 帧时间自适应降级 + IO/visibility 暂停 + reduced-motion 海报帧。

### 9.2 风险与缓解

| 风险 | 影响 | 缓解 |
| --- | --- | --- |
| 滚轮与页面滚动冲突 | 首屏"滚不动"或误缩放 | IO 0.55 阈值移交 + 边界放行 + 0.15 滞后;移动端横向才旋转(`pan-y`) |
| 紫色触及 design.md 红线 | 风格审查异议 | 紫色仅一臂、S≤72%、面积 <15%;红线本意是反"紫色渐变主视觉/霓虹",本方案无紫色渐变主视觉;已更新红线措辞备案 |
| 亮主题 additive 失效 | 星点发灰、星尘显脏 | 亮主题 NormalBlending + 深色墨点 + 星尘降量降透明度(§4.3) |
| 移动端性能/发热 | 掉帧、耗电 | 低档粒子 5.7k + dpr 1.4 + 无线 + IO 暂停;自适应再降级 |
| three 0.182 未来 WebGPU 迁移 | ShaderMaterial(GLSL)需改 TSL | 已记录为已知取舍;当前 WebGLRenderer 稳定,迁移时 shader 集中在一处(`shaders.ts`)成本可控 |
| 沉浸模式藏了导航 | 用户"找不到出口" | HUD 常驻 4s + Esc/再点即出 + 退出按钮,三重出口 |

### 9.3 明确取舍(不做)

- **不做 UnrealBloomPass**:性能与"AI 味光污染"双输,用软圆点 + 单 glow 替代。
- **不做真实引力模拟**:叙事不在此,对数螺旋 + 高斯散布已足够且可复现。
- **不做逐星点击/文章跳转**:留给 v3 数据驱动版本,先把 v2 的"氛围 + 交互"做扎实。
- **不用 OrbitControls**:其语义(右键 pan、滚轮 dolly 与页面滚动无协商机制)与"点击判定 + 滚轮移交"需求冲突,手写更可控。

---

## 10. 落地检查清单

- [ ] `lib/galaxy/palette.ts`:§4 全部色值常量化,双主题导出
- [ ] `lib/galaxy/geometry.ts`:§2.2 螺旋公式 + §5.2 属性表 + 近邻连线
- [ ] `lib/galaxy/shaders.ts`:§5.3 两段 GLSL
- [ ] `lib/galaxy/scene.ts`:GalaxyScene 类(init/dispose/loop/§3 全部交互/§6 降级)
- [ ] `components/galaxy-scene.tsx` + wrapper 复用 v1 挂载壳(动态导入 + WebGL 检测 + 兜底)
- [ ] Hero CSS:`galaxy-immersive` 类全套退场样式 + HUD + 暗角
- [ ] 内页接入 `preset: 'ambient'` L1/L2(§7)
- [ ] 验证:拖拽惯性手感、缩放边界放行、沉浸进出、主题切换、reduced-motion、移动端触屏
- [ ] design.md 同步更新红线条目措辞(紫色点缀 vs 紫色渐变主视觉的边界)
