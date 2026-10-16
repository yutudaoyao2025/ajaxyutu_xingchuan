/**
 * 星川 · 知识星系 —— BufferGeometry 生成（设计文档 §2.2 / §2.3 / §5.2 / §5.6）
 *
 * - 旋臂：对数螺旋 r(theta) = 0.50 * e^(0.22*theta) * 2.8,theta ∈ [0.5, 4.2]
 * - 属性表(§5.2):position / aArm(0-3 臂,4 尘,5 远星,6 核) / aT / aPhase /
 *   aSpeed / aSize(= 目标CSS像素 * 7/450,基准距离 7,视口高 900) / aAlpha
 * - 近邻连线:同旋臂内采样点找 1 个 <= 0.55 单位的最近邻(§2.3)
 * - 三档粒子预算(§5.6):高 ~14,200 / 中 ~9,300 / 低 ~5,700
 */

import * as THREE from "three";

/* ------------------------------------------------------------------ */
/* 常量(§2.2 / §5.4)                                                   */
/* ------------------------------------------------------------------ */

const ARM_GROWTH = 0.22;
const ARM_BASE = 0.5 * 2.8; // r(theta) = 0.50 * e^(0.22*theta) * 2.8
const THETA_MIN = 0.5;
const THETA_MAX = 4.2;
/** 由公式自身推导的半径范围(方案注释 r ∈ [1.55, 3.62] 为近似值) */
const R_MIN = ARM_BASE * Math.exp(ARM_GROWTH * THETA_MIN);
const R_MAX = ARM_BASE * Math.exp(ARM_GROWTH * THETA_MAX);

const DUST_R_MIN = 1.0;
const DUST_R_MAX = 4.6;
const FAR_R_MIN = 9;
const FAR_R_MAX = 16;
const LINK_MAX_DIST = 0.55;

/** aSize = 目标CSS像素 * 7 / 450(§5.4) */
const SIZE_FACTOR = 7 / 450;

const BRIGHT_RATIO = 0.25; // 25% 亮星(§2.2)
const BRIGHT_SIZE_MULT = 2.2; // 亮星 aSize x2.2
const BRIGHT_SPEED_MULT = 0.6; // 亮星闪烁周期更长
const ESCAPE_RATIO = 0.12; // 12% 逃逸场星(§2.2)

/* ------------------------------------------------------------------ */
/* 档位预算(§5.6)                                                      */
/* ------------------------------------------------------------------ */

export type GalaxyTier = "high" | "medium" | "low";

const TIER_COUNTS: Record<
  GalaxyTier,
  { perArm: number; dust: number; far: number; core: number; links: number }
> = {
  high: { perArm: 2400, dust: 3000, far: 1200, core: 400, links: 260 },
  medium: { perArm: 1600, dust: 1800, far: 800, core: 300, links: 160 },
  low: { perArm: 1000, dust: 1000, far: 450, core: 250, links: 0 },
};

/** §5.6 档位判定:移动/cores<=4 -> 低;dpr>2 或 cores<8 -> 中;其余高 */
export function detectTier(): GalaxyTier {
  if (typeof window === "undefined") return "medium";
  const cores = navigator.hardwareConcurrency || 4;
  const dpr = window.devicePixelRatio || 1;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  if (coarse || cores <= 4) return "low";
  if (dpr > 2 || cores < 8) return "medium";
  return "high";
}

/* ------------------------------------------------------------------ */
/* 随机工具                                                            */
/* ------------------------------------------------------------------ */

/** Box-Muller 标准正态 */
function gauss(): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/* ------------------------------------------------------------------ */
/* 属性打包(§5.2)                                                      */
/* ------------------------------------------------------------------ */

type PointAttrs = {
  position: Float32Array;
  aArm: Float32Array;
  aT: Float32Array;
  aPhase: Float32Array;
  aSpeed: Float32Array;
  aSize: Float32Array;
  aAlpha: Float32Array;
};

function makeAttrs(count: number): PointAttrs {
  return {
    position: new Float32Array(count * 3),
    aArm: new Float32Array(count),
    aT: new Float32Array(count),
    aPhase: new Float32Array(count),
    aSpeed: new Float32Array(count),
    aSize: new Float32Array(count),
    aAlpha: new Float32Array(count),
  };
}

function attrsToGeometry(attrs: PointAttrs, count: number): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(attrs.position, 3));
  geo.setAttribute("aArm", new THREE.BufferAttribute(attrs.aArm, 1));
  geo.setAttribute("aT", new THREE.BufferAttribute(attrs.aT, 1));
  geo.setAttribute("aPhase", new THREE.BufferAttribute(attrs.aPhase, 1));
  geo.setAttribute("aSpeed", new THREE.BufferAttribute(attrs.aSpeed, 1));
  geo.setAttribute("aSize", new THREE.BufferAttribute(attrs.aSize, 1));
  geo.setAttribute("aAlpha", new THREE.BufferAttribute(attrs.aAlpha, 1));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1);
  geo.boundingSphere.radius = count > 0 ? 24 : 0.001; // 含远星球壳,免逐点计算
  return geo;
}

/* ------------------------------------------------------------------ */
/* 旋臂粒子(§2.2)                                                      */
/* ------------------------------------------------------------------ */

export type ArmParticle = {
  x: number;
  y: number;
  z: number;
  /** 归一化半径(核端混色用) */
  t: number;
  /** 所属旋臂 0-3 */
  arm: number;
};

/**
 * 生成四臂粒子。
 * - 88% 对数螺旋:theta = lerp(thetaMin, thetaMax, pow(rand, 0.85))(幂次分布,核密臂端疏)
 * - perpendicular = gauss(0, 0.055 + 0.09*t)(转换为角度偏移 perp/r,臂向外张开)
 * - y = gauss(0, 0.045 + 0.05*sin(pi*t))(核薄、腰厚、缘稍薄)
 * - 12% 逃逸场星:盘内 r ∈ [0.6, 4.2] 均匀,y 散布 x2.5
 */
function generateArmParticles(
  perArm: number,
  options: { escapeRatio: number; scale: number },
): ArmParticle[] {
  const out: ArmParticle[] = [];
  const escapeRatio = options.escapeRatio;
  const scale = options.scale;
  for (let armIndex = 0; armIndex < 4; armIndex++) {
    const armBaseAngle = armIndex * (Math.PI / 2); // 四臂正交
    for (let i = 0; i < perArm; i++) {
      let x: number;
      let y: number;
      let z: number;
      let t: number;
      if (Math.random() < escapeRatio) {
        // 逃逸场星:盘内均匀(面积均匀 -> r 开方分布)
        const r = Math.sqrt(0.36 + Math.random() * (4.2 * 4.2 - 0.36));
        const ang = Math.random() * Math.PI * 2;
        t = clamp((r - R_MIN) / (R_MAX - R_MIN), 0, 1);
        const sigmaY = (0.045 + 0.05 * Math.sin(Math.PI * t)) * 2.5; // 散布 x2.5
        x = Math.cos(ang) * r * scale;
        z = Math.sin(ang) * r * scale;
        y = gauss() * sigmaY * scale;
      } else {
        const theta = lerp(THETA_MIN, THETA_MAX, Math.pow(Math.random(), 0.85));
        const r = ARM_BASE * Math.exp(ARM_GROWTH * theta) * scale;
        t = (theta - THETA_MIN) / (THETA_MAX - THETA_MIN);
        const perp = gauss() * (0.055 + 0.09 * t) * scale;
        const ang = armBaseAngle + theta + perp / Math.max(r, 0.001);
        const sigmaY = 0.045 + 0.05 * Math.sin(Math.PI * t);
        x = Math.cos(ang) * r;
        z = Math.sin(ang) * r;
        y = gauss() * sigmaY * scale;
      }
      out.push({ x, y, z, t, arm: armIndex });
    }
  }
  return out;
}

/** 旋臂粒子 -> BufferGeometry(含 25% 亮星规则,§2.2) */
function armParticlesToGeometry(particles: ArmParticle[]): THREE.BufferGeometry {
  const count = particles.length;
  const attrs = makeAttrs(count);
  for (let i = 0; i < count; i++) {
    const p = particles[i];
    attrs.position[i * 3] = p.x;
    attrs.position[i * 3 + 1] = p.y;
    attrs.position[i * 3 + 2] = p.z;
    attrs.aArm[i] = p.arm;
    attrs.aT[i] = p.t;
    attrs.aPhase[i] = Math.random() * Math.PI * 2;
    const bright = Math.random() < BRIGHT_RATIO;
    const px = (bright ? 2.2 : 1) * (1.4 + Math.random() * 1.2); // 1.4-2.6px,亮星 x2.2
    attrs.aSize[i] = px * SIZE_FACTOR;
    attrs.aSpeed[i] = (0.4 + Math.random() * 1.4) * (bright ? BRIGHT_SPEED_MULT : 1);
    attrs.aAlpha[i] = bright ? 0.7 + Math.random() * 0.3 : 0.5 + Math.random() * 0.35;
  }
  return attrsToGeometry(attrs, count);
}

/* ------------------------------------------------------------------ */
/* 星尘 / 远星 / 核(§2.3)                                              */
/* ------------------------------------------------------------------ */

type DustOptions = {
  count: number;
  /** aAlpha 区间 */
  alphaRange: [number, number];
  /** 目标 CSS 像素区间 */
  sizeRange: [number, number];
  /** 星尘层 aArm 标记 */
  arm: number;
};

function buildDustGeometry(options: DustOptions): THREE.BufferGeometry {
  const { count, alphaRange, sizeRange, arm } = options;
  const attrs = makeAttrs(count);
  for (let i = 0; i < count; i++) {
    // 盘内 r ∈ [1.0, 4.6] 幂律分布(对数均匀,核密缘疏)
    const u = Math.random();
    const r = Math.exp(lerp(Math.log(DUST_R_MIN), Math.log(DUST_R_MAX), u));
    const ang = Math.random() * Math.PI * 2;
    const t = clamp((r - DUST_R_MIN) / (DUST_R_MAX - DUST_R_MIN), 0, 1);
    const sigmaY = lerp(0.18, 0.35, t); // σ_y ∈ [0.18, 0.35]
    attrs.position[i * 3] = Math.cos(ang) * r;
    attrs.position[i * 3 + 1] = gauss() * sigmaY;
    attrs.position[i * 3 + 2] = Math.sin(ang) * r;
    attrs.aArm[i] = arm;
    attrs.aT[i] = t;
    attrs.aPhase[i] = Math.random() * Math.PI * 2;
    attrs.aSpeed[i] = 0.4 + Math.random() * 1.4;
    attrs.aSize[i] = lerp(sizeRange[0], sizeRange[1], Math.random()) * SIZE_FACTOR;
    attrs.aAlpha[i] = lerp(alphaRange[0], alphaRange[1], Math.random());
  }
  return attrsToGeometry(attrs, count);
}

/**
 * 远星球壳(§2.3)。选项化:
 * - rMax:壳层半径上限,hero 用 16;ambient 传 22,让壳层粒子够到画面上方与四角
 *   (盘状几何在俯视相机下投影不到上边缘,上方只能靠球壳);
 * - yMin:y/r 采样下限,hero -1 全球均匀;ambient 传 -0.35 偏向上半球,
 *   因为下半球方向与薄盘粒子重叠、浪费。
 */
type FarOptions = {
  count: number;
  /** aAlpha 区间 */
  alphaRange: [number, number];
  /** 目标 CSS 像素区间 */
  sizeRange: [number, number];
  rMax?: number;
  yMin?: number;
};

function buildFarGeometry(options: FarOptions): THREE.BufferGeometry {
  const { count, alphaRange, sizeRange, rMax = FAR_R_MAX, yMin = -1 } = options;
  const attrs = makeAttrs(count);
  for (let i = 0; i < count; i++) {
    // 球壳 r ∈ [9, rMax] 均匀随机方向(cosPhi 从 yMin 采样,偏向上半球)
    const r = lerp(FAR_R_MIN, rMax, Math.random());
    const cosPhi = yMin + Math.random() * (1 - yMin);
    const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
    const theta = Math.random() * Math.PI * 2;
    attrs.position[i * 3] = r * sinPhi * Math.cos(theta);
    attrs.position[i * 3 + 1] = r * cosPhi;
    attrs.position[i * 3 + 2] = r * sinPhi * Math.sin(theta);
    attrs.aArm[i] = 5;
    attrs.aT[i] = 0;
    attrs.aPhase[i] = Math.random() * Math.PI * 2;
    attrs.aSpeed[i] = 0.4 + Math.random() * 1.4; // 独立慢闪烁
    attrs.aSize[i] = lerp(sizeRange[0], sizeRange[1], Math.random()) * SIZE_FACTOR;
    attrs.aAlpha[i] = lerp(alphaRange[0], alphaRange[1], Math.random());
  }
  return attrsToGeometry(attrs, count);
}

/**
 * 宽域星尘层(§7 补强,v5.2):大半径薄盘 r ∈ [2.5, 20] 对数均匀分布。
 * 星尘层(dust)半径只到 4.6,集中在视口中部;远星壳(far)只有 ~9% 在视锥内,
 * 两者叠加仍导致屏幕边缘稀疏。宽域层把粒子场延伸到边缘,形成「全屏分散」的观感。
 * R_MAX 20 + depthFade 12->30:让 r≈18 的边角粒子(视深 ~21)仍有 ~0.6 衰减系数。
 */
function buildWideGeometry(options: {
  count: number;
  alphaRange: [number, number];
  sizeRange: [number, number];
}): THREE.BufferGeometry {
  const { count, alphaRange, sizeRange } = options;
  const attrs = makeAttrs(count);
  const WIDE_R_MIN = 2.5;
  const WIDE_R_MAX = 20;
  for (let i = 0; i < count; i++) {
    const u = Math.random();
    const r = Math.exp(lerp(Math.log(WIDE_R_MIN), Math.log(WIDE_R_MAX), u));
    const ang = Math.random() * Math.PI * 2;
    const t = clamp((r - WIDE_R_MIN) / (WIDE_R_MAX - WIDE_R_MIN), 0, 1);
    const sigmaY = lerp(0.16, 0.4, t); // 与 dust 同量级的薄盘
    attrs.position[i * 3] = Math.cos(ang) * r;
    attrs.position[i * 3 + 1] = gauss() * sigmaY;
    attrs.position[i * 3 + 2] = Math.sin(ang) * r;
    attrs.aArm[i] = 4; // 星尘标记 -> 取 uDustColor 中性色
    attrs.aT[i] = t;
    attrs.aPhase[i] = Math.random() * Math.PI * 2;
    attrs.aSpeed[i] = 0.4 + Math.random() * 1.4;
    attrs.aSize[i] = lerp(sizeRange[0], sizeRange[1], Math.random()) * SIZE_FACTOR;
    attrs.aAlpha[i] = lerp(alphaRange[0], alphaRange[1], Math.random());
  }
  return attrsToGeometry(attrs, count);
}

function buildCoreGeometry(count: number): THREE.BufferGeometry {
  const attrs = makeAttrs(count);
  for (let i = 0; i < count; i++) {
    // 双球壳:60% r=0.18(紧核) + 40% r=0.40(晕)
    const r = Math.random() < 0.6 ? 0.18 : 0.4;
    const cosPhi = Math.random() * 2 - 1;
    const sinPhi = Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
    const theta = Math.random() * Math.PI * 2;
    attrs.position[i * 3] = r * sinPhi * Math.cos(theta);
    attrs.position[i * 3 + 1] = r * cosPhi;
    attrs.position[i * 3 + 2] = r * sinPhi * Math.sin(theta);
    attrs.aArm[i] = 6;
    attrs.aT[i] = 0;
    attrs.aPhase[i] = 0; // 集体脉冲:相位一致
    attrs.aSpeed[i] = 0.4; // 集体缓脉冲(约 15s 周期)
    attrs.aSize[i] = (2.2 + Math.random() * 1.8) * SIZE_FACTOR; // 2.2-4.0px
    attrs.aAlpha[i] = 0.7 + Math.random() * 0.3;
  }
  return attrsToGeometry(attrs, count);
}

/* ------------------------------------------------------------------ */
/* 近邻连线(§2.3)                                                      */
/* ------------------------------------------------------------------ */

function buildLinkGeometry(
  particles: ArmParticle[],
  maxLinks: number,
): THREE.BufferGeometry | null {
  if (maxLinks <= 0 || particles.length === 0) return null;

  const byArm: ArmParticle[][] = [[], [], [], []];
  for (const p of particles) byArm[p.arm].push(p);

  const used = new Map<ArmParticle, number>();
  const position: number[] = [];
  const aArm: number[] = [];
  const aT: number[] = [];
  const aLineT: number[] = [];
  const perArmTarget = Math.ceil(maxLinks / 4);
  const limit2 = LINK_MAX_DIST * LINK_MAX_DIST;

  for (let a = 0; a < 4; a++) {
    const pts = byArm[a];
    let added = 0;
    const step = Math.max(1, Math.floor(pts.length / (perArmTarget * 3)));
    for (let i = 0; i < pts.length && added < perArmTarget; i += step) {
      const p = pts[i];
      if ((used.get(p) ?? 0) >= 2) continue;
      let best: ArmParticle | null = null;
      let bestD2 = limit2;
      for (let j = 0; j < pts.length; j++) {
        if (j === i) continue;
        const q = pts[j];
        if ((used.get(q) ?? 0) >= 2) continue;
        const dx = q.x - p.x;
        const dy = q.y - p.y;
        const dz = q.z - p.z;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < bestD2) {
          bestD2 = d2;
          best = q;
        }
      }
      if (!best) continue;
      used.set(p, (used.get(p) ?? 0) + 1);
      used.set(best, (used.get(best) ?? 0) + 1);
      position.push(p.x, p.y, p.z, best.x, best.y, best.z);
      aArm.push(a, a);
      aT.push(p.t, best.t);
      aLineT.push(0, 1); // alpha 沿线衰减:起点 -> 终点
      added++;
    }
  }

  if (position.length === 0) return null;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geo.setAttribute("aArm", new THREE.Float32BufferAttribute(aArm, 1));
  geo.setAttribute("aT", new THREE.Float32BufferAttribute(aT, 1));
  geo.setAttribute("aLineT", new THREE.Float32BufferAttribute(aLineT, 1));
  return geo;
}

/* ------------------------------------------------------------------ */
/* 对外构建 API                                                        */
/* ------------------------------------------------------------------ */

export type HeroGalaxyData = {
  arm: THREE.BufferGeometry;
  dust: THREE.BufferGeometry;
  far: THREE.BufferGeometry;
  core: THREE.BufferGeometry;
  links: THREE.BufferGeometry | null;
};

export type AmbientGalaxyData = {
  /** 单色「螺旋暗示」(L1 有,L2 无) */
  spiral: THREE.BufferGeometry | null;
  dust: THREE.BufferGeometry;
  far: THREE.BufferGeometry;
  /** 宽域星尘:大半径圆盘,把粒子场铺到屏幕边缘(v5.2 强化:R_MAX 20 + depthFade 30) */
  wide: THREE.BufferGeometry | null;
};

/** 首屏完整星系(§5.6 三档) */
export function buildHeroGalaxy(tier: GalaxyTier): HeroGalaxyData {
  const counts = TIER_COUNTS[tier];
  const armParticles = generateArmParticles(counts.perArm, {
    escapeRatio: ESCAPE_RATIO,
    scale: 1,
  });
  return {
    arm: armParticlesToGeometry(armParticles),
    // 星尘 alpha 按暗主题烘焙,亮主题用 layerOpacity 微调(见 palette.ts)
    dust: buildDustGeometry({
      count: counts.dust,
      alphaRange: [0.1, 0.22],
      sizeRange: [0.8, 1.5],
      arm: 4,
    }),
    far: buildFarGeometry({ count: counts.far, alphaRange: [0.35, 0.7], sizeRange: [0.7, 1.3] }),
    core: buildCoreGeometry(counts.core),
    links: buildLinkGeometry(armParticles, counts.links),
  };
}

/** §7 内页静默星尘:中性白灰墨、低透明、无彩色臂、无连线、无核 */
export function buildAmbientGalaxy(level: "L1" | "L2", mobile: boolean): AmbientGalaxyData {
  const halve = level === "L2" && mobile ? 0.5 : 1;
  const round = (n: number) => Math.max(1, Math.round(n * halve));
  if (level === "L1") {
    return {
      spiral: armParticlesToGeometry(
        generateArmParticles(round(100), { escapeRatio: 0, scale: 0.4 }), // 400 点缩到 40%
      ),
      dust: buildDustGeometry({
        count: round(1500),
        alphaRange: [0.1, 0.4], // v5.1 提亮:用户反馈要"看得见"的全屏粒子,仍低于中央星系
        sizeRange: [1.1, 2.2], // v5.2 加大点径:0.7-1.5px 在 1440 宽屏上几乎不可见
        arm: 4,
      }),
      // 远星壳:v5.2 加量到 2600 + rMax 22 + 偏向上半球 —— 薄盘够不到画面上方,
      // 顶部/四角靠壳层;壳层在 scene.ts 用独立 depthFade(14->44)不被压暗
      far: buildFarGeometry({
        count: round(2600),
        alphaRange: [0.2, 0.45],
        sizeRange: [1.0, 2.0],
        rMax: 22,
        yMin: -0.35,
      }),
      // 宽域层:r ∈ [2.5, 20] 对数均匀,配合 depthFade 12->30,铺满视口边缘与四角
      wide: buildWideGeometry({
        count: round(1500),
        alphaRange: [0.3, 0.55], // v5.2:0.5px 点径下 0.9 alpha 也看不见,点径上来后回调亮度
        sizeRange: [1.4, 2.8],
      }),
    };
  }
  return {
    spiral: null,
    dust: buildDustGeometry({
      count: round(850),
      alphaRange: [0.07, 0.3], // 合计 <= 0.30
      sizeRange: [0.9, 1.8],
      arm: 4,
    }),
    far: buildFarGeometry({
      count: round(1500),
      alphaRange: [0.12, 0.3],
      sizeRange: [0.9, 1.8],
      rMax: 22,
      yMin: -0.35,
    }),
    wide: buildWideGeometry({
      count: round(800),
      alphaRange: [0.16, 0.3],
      sizeRange: [1.1, 2.2],
    }),
  };
}
