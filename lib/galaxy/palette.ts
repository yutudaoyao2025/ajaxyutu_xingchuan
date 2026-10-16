/**
 * 星川 · 知识星系 —— 双主题色板（设计文档 §4 全部色值常量化）
 *
 * 配色哲学：黑白是纸与墨，彩色是星。
 * - 暗主题 = 夜幕星点（AdditiveBlending 发光，背景 #060709）
 * - 亮主题 = 纸上墨点（NormalBlending，背景 #F4F6F9）
 * - 彩色只出现在四条旋臂，四色对应四大知识领域，颜色本身携带信息。
 *
 * 色值严格取自 docs/3d-design-v2.md §4.2 / §4.3 两张表，未做任何改动。
 * 主题切换只更新 uniform + blending，geometry 零重建（见 scene.ts setTheme）。
 */

export type GalaxyPalette = {
  /** WebGL clear 色（场景背景） */
  bg: string;
  /** 星系核色（臂内渐变核端基准 + 核层） */
  core: string;
  /** glow 渐变内芯（暗主题亮核中心 #FFF6E3） */
  glowInner: string;
  /** glow 渐变色晕 */
  glowOuter: string;
  /** glow Sprite 不透明度（暗 0.5 / 亮 0.28） */
  glowOpacity: number;
  /** 四臂 colorA（§4.2 / §4.3 表，前端 / 后端 / 算法 / 折腾） */
  armColors: readonly [string, string, string, string];
  /** 四臂 colorB（第二色 stop，色彩流动用） */
  armColorsB: readonly [string, string, string, string];
  /** 星尘 */
  dust: string;
  /** 远景恒星 */
  far: string;
  /** 近邻连线 alpha 上限（暗 0.14 / 亮 0.10） */
  linkAlpha: number;
  /**
   * 分层不透明度缩放。aAlpha 按 §4.2 暗主题范围烘焙进 geometry，
   * 亮主题按 §4.3 范围用该系数微调（切主题只改 uniform，零重建）。
   */
  layerOpacity: { arm: number; dust: number; far: number; core: number };
};

/** §4.2 暗主题（默认，背景 #060709） */
export const DARK_GALAXY_PALETTE: GalaxyPalette = {
  bg: "#060709",
  core: "#FFE3A6",
  glowInner: "#FFF6E3",
  glowOuter: "#FFDF9E",
  glowOpacity: 0.5,
  armColors: ["#3FC5B4", "#9184E8", "#55B877", "#E2963A"],
  armColorsB: ["#56DCC6", "#A79BF2", "#6ECD8C", "#F2AC57"],
  dust: "#DDE3EC",
  far: "#F5F7FA",
  linkAlpha: 0.14,
  layerOpacity: { arm: 1, dust: 1, far: 1, core: 1 },
};

/** §4.3 亮主题（背景 #F4F6F9，纸上墨点） */
export const LIGHT_GALAXY_PALETTE: GalaxyPalette = {
  bg: "#F4F6F9",
  core: "#7C5E10",
  glowInner: "#E8C96A",
  glowOuter: "#E8C96A",
  glowOpacity: 0.28,
  armColors: ["#0F7A6C", "#5040B0", "#1E7A46", "#96590B"],
  // §4.3 未逐字给出 colorB，按 §4.2 的规则（同色相、L+4%）由工具推导
  armColorsB: [
    hueShift("#0F7A6C", 0, 0.04),
    hueShift("#5040B0", 0, 0.04),
    hueShift("#1E7A46", 0, 0.04),
    hueShift("#96590B", 0, 0.04),
  ],
  dust: "#8B96A8",
  far: "#4A5568",
  linkAlpha: 0.1,
  layerOpacity: { arm: 1, dust: 1.3, far: 0.85, core: 0.92 },
};

/** §7 内页静默星尘配色：只用中性白 / 灰 / 墨（hex 同样取自 §4.2 / §4.3 表） */
export type AmbientPalette = {
  dust: string;
  far: string;
  /** 单色「螺旋暗示」 */
  spiral: string;
  /** 分层不透明度缩放（亮主题纸上墨点需再收敛） */
  layerOpacity: number;
};

export const AMBIENT_DARK_PALETTE: AmbientPalette = {
  dust: "#DDE3EC",
  far: "#F5F7FA",
  spiral: "#DDE3EC",
  layerOpacity: 1,
};

export const AMBIENT_LIGHT_PALETTE: AmbientPalette = {
  dust: "#8B96A8",
  far: "#4A5568",
  spiral: "#4A5568",
  layerOpacity: 0.85, // v5.2:0.7 在白纸上偏淡,加大点径后需略提不透明度保证可见
};

/* ------------------------------------------------------------------ */
/* 色彩工具                                                            */
/* ------------------------------------------------------------------ */

type Hsl = { h: number; s: number; l: number };

/** hex(#rgb / #rrggbb) -> [r, g, b] (0-255) */
export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const n = Number.parseInt(full, 16);
  if (!Number.isFinite(n)) return [0, 0, 0];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function hexToHsl(hex: string): Hsl {
  const r = hexToRgb(hex)[0] / 255;
  const g = hexToRgb(hex)[1] / 255;
  const b = hexToRgb(hex)[2] / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l };
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return { h: h * 360, s, l };
}

function hslToHex(h: number, s: number, l: number): string {
  const hh = ((((h % 360) + 360) % 360) / 360);
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const component = (t: number): number => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const rgb = [component(hh + 1 / 3), component(hh), component(hh - 1 / 3)].map((v) =>
    Math.round(Math.min(1, Math.max(0, v)) * 255),
  );
  return (
    "#" +
    rgb
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

/**
 * 色相 / 明度偏移工具（§4.2 colorB 规则用）。
 * hueDelta 单位:度;lightnessDelta 为 0-1 的明度增量。
 */
export function hueShift(hex: string, hueDelta: number, lightnessDelta = 0): string {
  const hsl = hexToHsl(hex);
  const l = Math.min(1, Math.max(0, hsl.l + lightnessDelta));
  return hslToHex(hsl.h + hueDelta, hsl.s, l);
}
