/**
 * 星川 · 知识星系 —— GalaxyScene 命令式场景类（设计文档 §3 / §5 / §6 / §7）
 *
 * 框架无关:React 只负责挂载/卸载(见 components/galaxy-scene.tsx)。
 * - init(mount) / dispose() / setTheme(dark)
 * - §3 交互:拖拽惯性(0.005rad/px,纵轴钳制 ±0.9,e^-2.6dt 惯性 + e^-1.2dt 回归自转)、
 *   滚轮缩放(distance ∈ [3.2, 9.5],IO≥0.55 启用 + 边界放行)、点击进沉浸
 *   (html.galaxy-immersive + 推镜 3.6 + 自转 x3.2 + Lissajous 漫游 + HUD)、idle 6s 回归
 * - §6 降级:帧时间自适应(dpr 1.25 -> 关色彩流动+隐藏星尘)、reduced-motion 冻结、
 *   IO<10% 停 rAF、visibilitychange 暂停
 * - preset: "hero" 首屏完整星系 / "ambient" 内页静默星尘(§7,无交互)
 */

import * as THREE from "three";
import {
  AMBIENT_DARK_PALETTE,
  AMBIENT_LIGHT_PALETTE,
  DARK_GALAXY_PALETTE,
  LIGHT_GALAXY_PALETTE,
  type AmbientPalette,
  type GalaxyPalette,
  hexToRgb,
} from "./palette";
import {
  galaxyLinkFragmentShader,
  galaxyLinkVertexShader,
  galaxyPointsFragmentShader,
  galaxyPointsVertexShader,
} from "./shaders";
import { buildAmbientGalaxy, buildHeroGalaxy, detectTier } from "./geometry";

export type GalaxyPreset = "hero" | "ambient";
export type AmbientLevel = "L1" | "L2";

export type GalaxySceneOptions = {
  preset?: GalaxyPreset;
  /** ambient 档位(§7) */
  level?: AmbientLevel;
  dark?: boolean;
  /** §6.1 可选「可交互静态版」:冻结 uTime、无自转/惯性/漫游,仅渲染脏帧 */
  reducedMotion?: boolean;
  onReady?: () => void;
};

/* ---------------------------- 交互数值(§3) ---------------------------- */
const DRAG_SENSITIVITY = 0.005; // rad/px
const ROT_X_CLAMP = 0.9; // ±51°
const ROT_X_FOLLOW = 8; // 纵轴跟随 k
const INERTIA_DECAY = 2.6; // 释放惯性 e^-2.6dt
const BASE_RETURN = 1.2; // 回归自转 e^-1.2dt
const HERO_VBASE = 0.055; // 基础自转 rad/s(114s/圈)
const IMMERSIVE_VBASE = 0.176; // 沉浸自转 x3.2(36s/圈)
const DIST_MIN = 3.2;
const DIST_MAX = 9.5;
const DIST_DEFAULT = 7.0;
const DIST_IMMERSIVE = 3.6;
const DIST_FOLLOW = 7; // 距离平滑 e^-7dt
const WHEEL_STEP = 0.0011;
const WHEEL_EDGE_LAG = 0.15; // 边界放行滞后
const IO_WHEEL_RATIO = 0.55; // 可见率 >= 0.55 才接管滚轮
const IO_PAUSE_RATIO = 0.1; // 可见率 < 0.10 停 rAF
const IDLE_MS = 6000;
const CLICK_MOVE_TOLERANCE = 6; // px
const CLICK_TIME_TOLERANCE = 350; // ms
const CAM_PHI = 0.26; // 固定俯仰
const HUD_MS = 4000;
const PERF_WINDOW = 120;
const PERF_MEDIAN_LIMIT = 0.02; // 20ms
const INERTIA_HANDOVER = 0.045; // 惯性衰减到该速度后交还回归自转

/* ---------------------------- 小工具 ---------------------------- */

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

/** 程序生成 glow Sprite 纹理(128x128 Canvas 径向渐变,§2.4) */
function createGlowTexture(inner: string, outer: string): THREE.Texture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const [r, g, b] = hexToRgb(outer);
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.35, outer);
    grad.addColorStop(1, "rgba(" + r + "," + g + "," + b + ",0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ---------------------------- 场景类 ---------------------------- */

export class GalaxyScene {
  private readonly options: GalaxySceneOptions;
  private readonly preset: GalaxyPreset;

  private mount: HTMLElement | null = null;
  private interactionHost: HTMLElement | null = null;
  private renderer: THREE.WebGLRenderer | null = null;
  private scene: THREE.Scene | null = null;
  private camera: THREE.PerspectiveCamera | null = null;
  private tiltGroup: THREE.Group | null = null;
  private spinGroup: THREE.Group | null = null;

  private armPoints: THREE.Points | null = null;
  private dustPoints: THREE.Points | null = null;
  private farPoints: THREE.Points | null = null;
  private widePoints: THREE.Points | null = null;
  private corePoints: THREE.Points | null = null;
  private linkLines: THREE.LineSegments | null = null;
  private glowSprite: THREE.Sprite | null = null;

  private geometries: THREE.BufferGeometry[] = [];
  private pointsMaterials: THREE.ShaderMaterial[] = [];
  private linkMaterial: THREE.ShaderMaterial | null = null;
  private glowTextures: { dark: THREE.Texture; light: THREE.Texture } | null = null;

  /* uniform:颜色/时间跨材质共享,改一处全部生效 */
  private shared = {
    uTime: { value: 0 },
    uSpin: { value: 0 },
    uScale: { value: 480 },
    uFlow: { value: 1 },
    uTwinkle: { value: 1 },
    uDepthFade: { value: new THREE.Vector2(9, 17) }, // hero 基准;ambient 盘层在 init 改 12->32,远星壳独立 14->44
    uArmColors: {
      value: [new THREE.Color(), new THREE.Color(), new THREE.Color(), new THREE.Color()],
    },
    uArmColorsB: {
      value: [new THREE.Color(), new THREE.Color(), new THREE.Color(), new THREE.Color()],
    },
    uCoreColor: { value: new THREE.Color() },
    uDustColor: { value: new THREE.Color() },
    uFarColor: { value: new THREE.Color() },
  };

  /* 旋转 / 缩放 / 相机状态 */
  private rotY = 0;
  private rotX = 0;
  private targetRotX = 0;
  private v = 0;
  private vBase = HERO_VBASE;
  private baseVBase = HERO_VBASE;
  private inertiaActive = false;
  private distance = DIST_DEFAULT;
  private targetDistance = DIST_DEFAULT;
  private camTheta = 0;
  private camPhi = CAM_PHI;
  private time = 8; // reduced-motion 海报帧:固定相位
  private immersive = false;
  private idle = false;
  private lastInteraction = 0;
  private lastTime = 0;

  /* 指针 / 拖拽 / 捏合 */
  private pointers = new Map<number, { x: number; y: number }>();
  private dragging = false;
  private downX = 0;
  private downY = 0;
  private downTime = 0;
  private lastPX = 0;
  private lastPY = 0;
  private lastMoveTime = 0;
  private moveSamples: { t: number; dx: number }[] = [];
  private pinchLast: number | null = null;

  /* 循环 / 观察者 / 降级 */
  private raf = 0;
  private running = false;
  private disposed = false;
  private readyReported = false;
  private needsRender = true;
  private io: IntersectionObserver | null = null;
  /** 布局观察者:CSS 延迟应用(dev 模式样式后到)/字体加载/滚动条出现都会改变挂载点尺寸,
   *  仅靠 window resize 会漏掉 —— 曾导致 canvas 按错误高度(如 88px)定格、粒子只在窄条可见 */
  private ro: ResizeObserver | null = null;
  /** 上次 applySize 的测量值(变化才重建绘图缓冲) */
  private sizeW = 0;
  private sizeH = 0;
  private visibleRatio = 1;
  private wheelEnabled = true;
  private resizeTimer: number | null = null;
  private degradeLevel = 0;
  private frameTimes: number[] = [];

  /* HUD */
  private hud: HTMLDivElement | null = null;
  private hudTimer: number | null = null;

  private readonly reducedMotion: boolean;
  private readonly dark: boolean;

  constructor(options: GalaxySceneOptions = {}) {
    this.options = options;
    this.preset = options.preset ?? "hero";
    this.reducedMotion = options.reducedMotion ?? false;
    this.dark = options.dark ?? true;
    if (this.preset === "ambient") {
      const level = options.level ?? "L1";
      this.baseVBase = level === "L1" ? (Math.PI * 2) / 260 : (Math.PI * 2) / 300; // 260s/300s 每圈
      this.distance = 9;
      this.targetDistance = 9;
    }
    if (this.reducedMotion) {
      this.vBase = 0.03; // ambient 慢自转：背景点缀旋转，弱于中央星系
      this.baseVBase = 0;
    }
  }

  /* ---------------------------- 生命周期 ---------------------------- */

  init(mount: HTMLElement): void {
    if (this.disposed) return;
    this.mount = mount;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false, // 点状渲染无需 MSAA,软边由 shader 出(§5.5)
        powerPreference: "high-performance",
      });
    } catch {
      /* WebGL 上下文创建失败:交给上层兜底,不算已初始化 */
      this.options.onReady?.();
      return;
    }
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const dprCap = coarse ? 1.4 : 1.75; // §5.5
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.inset = "0";
    renderer.domElement.setAttribute("aria-hidden", "true");
    mount.style.touchAction = "pan-y"; // 纵向滑动交给页面,横向旋转(§3.1)
    mount.appendChild(renderer.domElement);
    this.renderer = renderer;

    const scene = new THREE.Scene();
    this.scene = scene;
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100); // fov 50(§2.1)
    this.camera = camera;

    // tiltGroup(固定俯仰) > spinGroup(自转+拖拽)(§2.1)
    const tiltGroup = new THREE.Group();
    tiltGroup.rotation.z = -0.32;
    tiltGroup.rotation.x = 0.18;
    const spinGroup = new THREE.Group();
    tiltGroup.add(spinGroup);
    scene.add(tiltGroup);
    this.tiltGroup = tiltGroup;
    this.spinGroup = spinGroup;

    if (this.preset === "hero") {
      const data = buildHeroGalaxy(detectTier());
      this.armPoints = new THREE.Points(data.arm, this.makePointsMaterial(1));
      this.dustPoints = new THREE.Points(data.dust, this.makePointsMaterial(1));
      this.farPoints = new THREE.Points(data.far, this.makePointsMaterial(1));
      this.corePoints = new THREE.Points(data.core, this.makePointsMaterial(1));
      spinGroup.add(this.armPoints, this.dustPoints, this.farPoints, this.corePoints);
      this.geometries.push(data.arm, data.dust, data.far, data.core);
      if (data.links) {
        this.linkMaterial = this.makeLinkMaterial();
        this.linkLines = new THREE.LineSegments(data.links, this.linkMaterial);
        spinGroup.add(this.linkLines);
        this.geometries.push(data.links);
      }
      // glow Sprite:全场景唯一光源感来源,刻意不上 Bloom(§2.4)
      const textures = this.getGlowTextures();
      const spriteMaterial = new THREE.SpriteMaterial({
        map: textures.dark,
        transparent: true,
        depthWrite: false,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
      });
      this.glowSprite = new THREE.Sprite(spriteMaterial);
      this.glowSprite.scale.set(2.8, 2.8, 1);
      spinGroup.add(this.glowSprite);
    } else {
      const level = this.options.level ?? "L1";
      const data = buildAmbientGalaxy(level, coarse);
      if (data.spiral) {
        this.armPoints = new THREE.Points(data.spiral, this.makePointsMaterial(1));
        spinGroup.add(this.armPoints);
        this.geometries.push(data.spiral);
      }
      this.dustPoints = new THREE.Points(data.dust, this.makePointsMaterial(1));
      /* v5.2 远星壳独立 depthFade(14->44):壳层是「天空」,落在画面上方的粒子天然视深
         15-28,与盘层共享衰减会被压到不可见(曾导致屏幕上方 1/4 完全空白) */
      this.farPoints = new THREE.Points(data.far, this.makePointsMaterial(1, [14, 44]));
      this.widePoints = data.wide ? new THREE.Points(data.wide, this.makePointsMaterial(1)) : null;
      spinGroup.add(this.dustPoints, this.farPoints);
      if (this.widePoints) spinGroup.add(this.widePoints);
      this.geometries.push(data.dust, data.far);
      if (data.wide) this.geometries.push(data.wide);
      // 中性无色(uFlow=0)，但保留可见闪烁(uTwinkle=1)与自转；alpha 压制亮度,不超中央星系
      this.shared.uFlow.value = 0;
      this.shared.uTwinkle.value = 1;
      /* v5.2 盘层(螺旋/星尘/宽域)共享衰减 12->32:宽域层 r<=20 的最远粒子(视深 ~28.7)
         衰减到 ~0.06,形成软边界,不出现「圆盘切边」;远星壳用上面的独立 14->44 */
      this.shared.uDepthFade.value.set(12, 32);
    }

    this.setTheme(this.dark);
    this.applySize();
    this.applyCamera(0.016);

    /* 交互:hero 才挂(§3);ambient 完全静默(§7) */
    if (this.preset === "hero") {
      const host = (mount.closest(".home-hero") as HTMLElement | null) ?? mount;
      this.interactionHost = host;
      host.style.touchAction = "pan-y";
      host.addEventListener("pointerdown", this.onPointerDown);
      host.addEventListener("pointermove", this.onPointerMove);
      host.addEventListener("pointerup", this.onPointerUp);
      host.addEventListener("pointercancel", this.onPointerCancel);
      host.addEventListener("wheel", this.onWheel, { passive: false });
      window.addEventListener("keydown", this.onKeyDown);
    }
    window.addEventListener("resize", this.onResize);
    document.addEventListener("visibilitychange", this.onVisibility);

    /* IO:hero 可见率 < 0.10 停 rAF;>= 0.55 才接管滚轮(§3.2 / §6) */
    this.io = new IntersectionObserver(this.onIntersect, {
      threshold: [0, IO_PAUSE_RATIO, IO_WHEEL_RATIO, 1],
    });
    this.io.observe(mount);

    /* RO:挂载点盒子变化即重新测量(首帧可能早于 CSS 应用,见字段注释) */
    this.ro = new ResizeObserver(() => {
      this.applySize();
      this.needsRender = true;
    });
    this.ro.observe(mount);

    this.lastInteraction = performance.now();
    this.lastTime = performance.now();
    this.start();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.stop();

    if (this.interactionHost) {
      const host = this.interactionHost;
      host.removeEventListener("pointerdown", this.onPointerDown);
      host.removeEventListener("pointermove", this.onPointerMove);
      host.removeEventListener("pointerup", this.onPointerUp);
      host.removeEventListener("pointercancel", this.onPointerCancel);
      host.removeEventListener("wheel", this.onWheel);
      host.style.touchAction = "";
      host.style.cursor = "";
      host.style.userSelect = "";
      this.interactionHost = null;
    }
    if (this.mount) this.mount.style.touchAction = "";
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("resize", this.onResize);
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.io?.disconnect();
    this.io = null;
    this.ro?.disconnect();
    this.ro = null;
    if (this.resizeTimer !== null) window.clearTimeout(this.resizeTimer);
    if (this.hudTimer !== null) window.clearTimeout(this.hudTimer);
    this.hud?.remove();
    this.hud = null;
    document.documentElement.classList.remove("galaxy-immersive");

    for (const g of this.geometries) g.dispose();
    this.geometries = [];
    for (const m of this.pointsMaterials) m.dispose();
    this.pointsMaterials = [];
    this.linkMaterial?.dispose();
    this.linkMaterial = null;
    this.glowSprite?.material.dispose();
    this.glowSprite = null;
    if (this.glowTextures) {
      this.glowTextures.dark.dispose();
      this.glowTextures.light.dispose();
      this.glowTextures = null;
    }

    if (this.renderer) {
      const canvas = this.renderer.domElement;
      this.renderer.dispose();
      this.renderer.forceContextLoss();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      this.renderer = null;
    }
    this.scene = null;
    this.camera = null;
    this.spinGroup = null;
    this.tiltGroup = null;
    this.mount = null;
  }

  /* ---------------------------- 主题(零重建) ---------------------------- */

  setTheme(dark: boolean): void {
    if (this.disposed) return;
    const blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending; // §2.4

    if (this.preset === "ambient") {
      const ap: AmbientPalette = dark ? AMBIENT_DARK_PALETTE : AMBIENT_LIGHT_PALETTE;
      // §7:只用中性白/灰/墨,四臂 uniform 全部置同色 -> flow 混合为无色
      for (const c of this.shared.uArmColors.value) c.set(ap.spiral);
      for (const c of this.shared.uArmColorsB.value) c.set(ap.spiral);
      this.shared.uCoreColor.value.set(ap.spiral);
      this.shared.uDustColor.value.set(ap.dust);
      this.shared.uFarColor.value.set(ap.far);
      for (const m of this.pointsMaterials) {
        m.uniforms.uOpacity.value = ap.layerOpacity;
        m.blending = blending;
      }
    } else {
      const p: GalaxyPalette = dark ? DARK_GALAXY_PALETTE : LIGHT_GALAXY_PALETTE;
      this.shared.uArmColors.value.forEach((c, i) => c.set(p.armColors[i]));
      this.shared.uArmColorsB.value.forEach((c, i) => c.set(p.armColorsB[i]));
      this.shared.uCoreColor.value.set(p.core);
      this.shared.uDustColor.value.set(p.dust);
      this.shared.uFarColor.value.set(p.far);
      const opacityOf = (layer: "arm" | "dust" | "far" | "core") => p.layerOpacity[layer];
      if (this.armPoints) (this.armPoints.material as THREE.ShaderMaterial).uniforms.uOpacity.value = opacityOf("arm");
      if (this.dustPoints) (this.dustPoints.material as THREE.ShaderMaterial).uniforms.uOpacity.value = opacityOf("dust");
      if (this.farPoints) (this.farPoints.material as THREE.ShaderMaterial).uniforms.uOpacity.value = opacityOf("far");
      if (this.corePoints) (this.corePoints.material as THREE.ShaderMaterial).uniforms.uOpacity.value = opacityOf("core");
      for (const m of this.pointsMaterials) m.blending = blending;
      if (this.linkMaterial) {
        this.linkMaterial.blending = blending;
        this.linkMaterial.uniforms.uAlpha.value = p.linkAlpha;
      }
      if (this.glowSprite) {
        const mat = this.glowSprite.material as THREE.SpriteMaterial;
        mat.blending = blending;
        mat.opacity = p.glowOpacity;
        const textures = this.getGlowTextures();
        mat.map = dark ? textures.dark : textures.light;
        mat.needsUpdate = true;
      }
    }

    if (this.renderer) {
      const bg = dark ? DARK_GALAXY_PALETTE.bg : LIGHT_GALAXY_PALETTE.bg;
      /* 两种 preset 均透明清屏:hero 让 fixed 的全屏星尘(ambient)透出,
         形成「中央星系 + 全屏分散粒子」的叠加;底色由 body 的 paper 提供 */
      this.renderer.setClearColor(new THREE.Color(bg), 0);
    }
    this.needsRender = true;
  }

  /* ---------------------------- 材质 ---------------------------- */

  /**
   * Points 材质。depthFade 传入时创建独立 uDepthFade uniform(不共享),
   * 用于 ambient 远星壳「天空」层的缓衰减;缺省用共享 uniform(hero 全 layers /
   * ambient 盘层)。
   */
  private makePointsMaterial(uOpacity: number, depthFade?: [number, number]): THREE.ShaderMaterial {
    const mat = new THREE.ShaderMaterial({
      vertexShader: galaxyPointsVertexShader,
      fragmentShader: galaxyPointsFragmentShader,
      uniforms: {
        uTime: this.shared.uTime,
        uSpin: this.shared.uSpin,
        uScale: this.shared.uScale,
        uFlow: this.shared.uFlow,
        uTwinkle: this.shared.uTwinkle,
        uDepthFade: depthFade
          ? { value: new THREE.Vector2(depthFade[0], depthFade[1]) }
          : this.shared.uDepthFade,
        uOpacity: { value: uOpacity },
        uArmColors: this.shared.uArmColors,
        uArmColorsB: this.shared.uArmColorsB,
        uCoreColor: this.shared.uCoreColor,
        uDustColor: this.shared.uDustColor,
        uFarColor: this.shared.uFarColor,
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.pointsMaterials.push(mat);
    return mat;
  }

  private makeLinkMaterial(): THREE.ShaderMaterial {
    return new THREE.ShaderMaterial({
      vertexShader: galaxyLinkVertexShader,
      fragmentShader: galaxyLinkFragmentShader,
      uniforms: {
        uTime: this.shared.uTime,
        uAlpha: { value: DARK_GALAXY_PALETTE.linkAlpha },
        uArmColors: this.shared.uArmColors,
        uCoreColor: this.shared.uCoreColor,
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }

  private getGlowTextures(): { dark: THREE.Texture; light: THREE.Texture } {
    if (!this.glowTextures) {
      this.glowTextures = {
        dark: createGlowTexture(DARK_GALAXY_PALETTE.glowInner, DARK_GALAXY_PALETTE.glowOuter),
        light: createGlowTexture(LIGHT_GALAXY_PALETTE.glowInner, LIGHT_GALAXY_PALETTE.glowOuter),
      };
    }
    return this.glowTextures;
  }

  /* ---------------------------- 渲染循环 ---------------------------- */

  private start(): void {
    if (this.running || this.disposed || !this.renderer) return;
    this.running = true;
    this.lastTime = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  private stop(): void {
    this.running = false;
    if (this.raf) {
      cancelAnimationFrame(this.raf);
      this.raf = 0;
    }
  }

  private tick = (): void => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.tick);
    const now = performance.now();
    const realDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(realDt, 0.1); // 切标签页回来不跳变(§3.1)

    if (this.reducedMotion) {
      // §6.1 可交互静态版:仅渲染脏帧(拖拽/缩放的跟随动画结束后停渲染)
      const settled =
        Math.abs(this.targetRotX - this.rotX) < 0.0004 &&
        Math.abs(this.targetDistance - this.distance) < 0.0004;
      if (this.needsRender || !settled) {
        this.update(dt);
        this.renderFrame();
        this.needsRender = false;
      }
      return;
    }

    this.update(dt);
    this.renderFrame();
    this.checkPerf(realDt);
    if (!this.readyReported) {
      this.readyReported = true;
      this.options.onReady?.();
    }
  };

  private update(dt: number): void {
    const now = performance.now();
    this.idle = now - this.lastInteraction > IDLE_MS;

    /* 纵轴跟随(拖拽中/后都生效,k=8 较快回弹) */
    this.rotX += (this.targetRotX - this.rotX) * (1 - Math.exp(-ROT_X_FOLLOW * dt));

    /* 距离平滑(e^-7dt) */
    this.distance += (this.targetDistance - this.distance) * (1 - Math.exp(-DIST_FOLLOW * dt));

    if (this.reducedMotion) {
      // 冻结:uTime 固定、无自转、无惯性、无漫游
      this.applyTransforms();
      this.applyCamera(dt);
      return;
    }

    /* 自转 + 惯性(§3.1) */
    if (!this.dragging) {
      if (this.inertiaActive) {
        this.v *= Math.exp(-INERTIA_DECAY * dt);
        if (Math.abs(this.v) < INERTIA_HANDOVER) this.inertiaActive = false;
      }
      if (!this.inertiaActive) {
        // 惯性衰减后平滑回归基础自转,不是硬停
        this.v += (this.vBase - this.v) * (1 - Math.exp(-BASE_RETURN * dt));
      }
      this.rotY += this.v * dt;
    }

    this.time += dt;
    this.applyTransforms();
    this.applyCamera(dt);
  }

  private applyTransforms(): void {
    if (!this.spinGroup) return;
    this.spinGroup.rotation.y = this.rotY;
    this.spinGroup.rotation.x = this.rotX;
    this.shared.uSpin.value = this.rotY;
    this.shared.uTime.value = this.time;
  }

  private applyCamera(dt: number): void {
    if (!this.camera) return;
    /* 沉浸 + 非 idle:Lissajous 漫游(周期约 90s,极慢);否则缓回默认(§3.4) */
    let targetTheta = 0;
    let targetPhi = CAM_PHI;
    if (this.immersive && !this.idle) {
      targetTheta = Math.sin(0.07 * this.time) * 0.2;
      targetPhi = CAM_PHI + Math.cos(0.05 * this.time) * 0.05;
    }
    const camK = 1 - Math.exp(-2.2 * dt);
    this.camTheta += (targetTheta - this.camTheta) * camK;
    this.camPhi += (targetPhi - this.camPhi) * camK;
    const cp = Math.cos(this.camPhi);
    this.camera.position.set(
      this.distance * cp * Math.sin(this.camTheta),
      this.distance * Math.sin(this.camPhi),
      this.distance * cp * Math.cos(this.camTheta),
    );
    this.camera.lookAt(0, 0.05, 0);
  }

  private renderFrame(): void {
    if (!this.renderer || !this.scene || !this.camera) return;
    this.renderer.render(this.scene, this.camera);
  }

  /** §5.6 自适应降级:每 120 帧取帧时间中位数,> 20ms 依次降级 */
  private checkPerf(realDt: number): void {
    this.frameTimes.push(realDt);
    if (this.frameTimes.length < PERF_WINDOW) return;
    const sorted = this.frameTimes.slice().sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    this.frameTimes = [];
    if (median <= PERF_MEDIAN_LIMIT || this.degradeLevel >= 2) return;
    if (this.degradeLevel === 0) {
      this.degradeLevel = 1;
      this.renderer?.setPixelRatio(1.25);
      this.sizeW = 0; // 像素比变化需强制重建绘图缓冲(绕过 applySize 守卫)
      this.sizeH = 0;
      this.applySize();
    } else {
      this.degradeLevel = 2;
      this.shared.uFlow.value = 0.3; // 关色彩流动
      if (this.dustPoints) this.dustPoints.visible = false; // 隐藏星尘层
      if (this.widePoints) this.widePoints.visible = false; // 隐藏宽域层
    }
  }

  /* ---------------------------- 尺寸 ---------------------------- */

  private applySize(): void {
    if (!this.mount || !this.renderer || !this.camera) return;
    const w = this.mount.clientWidth || window.innerWidth;
    const h = this.mount.clientHeight || window.innerHeight;
    /* 尺寸未变则跳过:RO 可能因布局抖动频繁触发,无谓重建绘图缓冲会掉帧 */
    if (w === this.sizeW && h === this.sizeH) return;
    this.sizeW = w;
    this.sizeH = h;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    const buf = new THREE.Vector2();
    this.renderer.getDrawingBufferSize(buf);
    this.shared.uScale.value = buf.height * 0.5; // device px(§5.4)
  }

  private onResize = (): void => {
    if (this.resizeTimer !== null) window.clearTimeout(this.resizeTimer);
    this.resizeTimer = window.setTimeout(() => {
      this.resizeTimer = null;
      this.applySize();
      this.needsRender = true;
    }, 150); // debounce 150ms(§5.5)
  };

  /* ---------------------------- 暂停策略(§6) ---------------------------- */

  private onIntersect = (entries: IntersectionObserverEntry[]): void => {
    const ratio = entries[entries.length - 1].intersectionRatio;
    this.visibleRatio = ratio;
    this.wheelEnabled = ratio >= IO_WHEEL_RATIO;
    if (ratio < IO_PAUSE_RATIO) this.stop();
    else this.start();
  };

  private onVisibility = (): void => {
    if (document.visibilityState === "visible") {
      this.lastInteraction = performance.now(); // 重置 idle 计时,避免回来瞬间跳变
      this.start();
    } else {
      this.stop();
    }
  };

  /* ---------------------------- 交互(§3) ---------------------------- */

  private markInteraction(): void {
    this.lastInteraction = performance.now();
  }

  private onPointerDown = (e: PointerEvent): void => {
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    this.markInteraction();
    if (this.pointers.size >= 2) {
      /* 双指:取消旋转,进入捏合缩放 */
      this.dragging = false;
      this.pinchLast = this.pointerSpan();
      return;
    }
    if (e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target && typeof target.closest === "function") {
      if (target.closest("a, button, input, textarea, select")) return; // 不劫持链接/按钮
    }
    this.dragging = true;
    this.downX = e.clientX;
    this.downY = e.clientY;
    this.downTime = performance.now();
    this.lastPX = e.clientX;
    this.lastPY = e.clientY;
    this.lastMoveTime = performance.now();
    this.moveSamples = [];
    this.inertiaActive = false;
    if (this.interactionHost) {
      try {
        this.interactionHost.setPointerCapture(e.pointerId); // 移出画布也能收到 up
      } catch {
        /* ignore */
      }
      this.interactionHost.style.cursor = "grabbing";
      this.interactionHost.style.userSelect = "none";
    }
    if (e.cancelable) e.preventDefault();
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (!this.pointers.has(e.pointerId)) return;
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (this.pointers.size >= 2) {
      /* 双指 pinch:中心距变化 x 0.005 映射到 target(§3.2) */
      const span = this.pointerSpan();
      if (this.pinchLast !== null) {
        const delta = (span - this.pinchLast) * 0.005;
        this.targetDistance = clamp(this.targetDistance - delta, DIST_MIN, DIST_MAX);
        this.markInteraction();
        this.needsRender = true;
      }
      this.pinchLast = span;
      return;
    }

    if (!this.dragging) return;
    const now = performance.now();
    const dx = e.clientX - this.lastPX;
    const dy = e.clientY - this.lastPY;
    this.rotY += dx * DRAG_SENSITIVITY;
    this.targetRotX = clamp(this.targetRotX + dy * DRAG_SENSITIVITY, -ROT_X_CLAMP, ROT_X_CLAMP);
    this.moveSamples.push({ t: now, dx });
    if (this.moveSamples.length > 12) this.moveSamples.shift();
    this.lastPX = e.clientX;
    this.lastPY = e.clientY;
    this.lastMoveTime = now;
    this.markInteraction();
    this.needsRender = true;
  };

  private onPointerUp = (e: PointerEvent): void => {
    const wasDragging = this.dragging;
    this.pointers.delete(e.pointerId);
    if (this.pointers.size < 2) this.pinchLast = null;
    if (this.interactionHost?.hasPointerCapture(e.pointerId)) {
      try {
        this.interactionHost.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    }
    if (this.interactionHost) {
      this.interactionHost.style.cursor = "";
      this.interactionHost.style.userSelect = "";
    }
    if (!wasDragging) return;
    this.dragging = false;

    /* 点击 vs 拖拽:位移 < 6px 且时长 < 350ms 且左键(§3.3) */
    const heldMs = performance.now() - this.downTime;
    const moveDist = Math.hypot(e.clientX - this.downX, e.clientY - this.downY);
    if (e.button === 0 && moveDist < CLICK_MOVE_TOLERANCE && heldMs < CLICK_TIME_TOLERANCE) {
      this.toggleImmersive();
      return;
    }
    if (this.reducedMotion) return; // 冻结模式无惯性

    /* 释放惯性:最近 ~120ms 的平均角速度 */
    const now = performance.now();
    let dxSum = 0;
    let tMin = now;
    for (const s of this.moveSamples) {
      if (now - s.t <= 120) {
        dxSum += s.dx;
        if (s.t < tMin) tMin = s.t;
      }
    }
    const span = (now - tMin) / 1000;
    const flickV = span > 0.03 ? (dxSum * DRAG_SENSITIVITY) / span : 0;
    this.v = clamp(flickV, -4, 4);
    this.inertiaActive = Math.abs(this.v) > INERTIA_HANDOVER;
  };

  private onPointerCancel = (e: PointerEvent): void => {
    this.pointers.delete(e.pointerId);
    if (this.pointers.size < 2) this.pinchLast = null;
    if (this.dragging) {
      /* 纵向滑动被浏览器接管(touch-action: pan-y):直接结束,不给惯性 */
      this.dragging = false;
      if (this.interactionHost) {
        this.interactionHost.style.cursor = "";
        this.interactionHost.style.userSelect = "";
      }
    }
  };

  private onWheel = (e: WheelEvent): void => {
    this.markInteraction();
    if (!this.wheelEnabled) return; // Hero 可见率 < 0.55:放行页面滚动
    const unit = e.deltaMode === 1 ? 16 : 1; // DOM_DELTA_LINE
    const raw = this.targetDistance + e.deltaY * unit * WHEEL_STEP;
    /* 边界放行:到达 min/max 后再滚 0.15 滞后,交还页面滚动(§3.2) */
    if (
      (raw < DIST_MIN - WHEEL_EDGE_LAG && e.deltaY < 0) ||
      (raw > DIST_MAX + WHEEL_EDGE_LAG && e.deltaY > 0)
    ) {
      return;
    }
    if (e.cancelable) e.preventDefault();
    this.targetDistance = clamp(raw, DIST_MIN, DIST_MAX);
    this.needsRender = true;
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (e.key === "Escape" && this.immersive) {
      e.preventDefault();
      this.exitImmersive();
    }
  };

  private pointerSpan(): number {
    const ids = Array.from(this.pointers.keys());
    if (ids.length < 2) return 0;
    const a = this.pointers.get(ids[0]);
    const b = this.pointers.get(ids[1]);
    if (!a || !b) return 0;
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  /* ---------------------------- 沉浸模式(§3.3) ---------------------------- */

  private toggleImmersive(): void {
    if (this.reducedMotion) return;
    if (this.immersive) this.exitImmersive();
    else this.enterImmersive();
  }

  private enterImmersive(): void {
    this.immersive = true;
    document.documentElement.classList.add("galaxy-immersive"); // CSS 退场(见 globals.css)
    this.targetDistance = DIST_IMMERSIVE; // 推镜 3.6
    this.vBase = IMMERSIVE_VBASE; // 自转 x3.2
    this.showHud();
    this.markInteraction();
  }

  private exitImmersive(): void {
    if (!this.immersive) return;
    this.immersive = false;
    document.documentElement.classList.remove("galaxy-immersive");
    this.targetDistance = DIST_DEFAULT; // 距离还原 7.0
    this.vBase = this.baseVBase; // 自转还原 0.055
    this.hideHud();
    this.markInteraction();
  }

  private showHud(): void {
    if (!this.hud) this.createHud();
    const hud = this.hud;
    if (!hud) return;
    hud.classList.add("galaxy-hud--visible");
    if (this.hudTimer !== null) window.clearTimeout(this.hudTimer);
    this.hudTimer = window.setTimeout(() => {
      hud.classList.remove("galaxy-hud--visible"); // 4s 后淡出
    }, HUD_MS);
  }

  private hideHud(): void {
    if (this.hudTimer !== null) {
      window.clearTimeout(this.hudTimer);
      this.hudTimer = null;
    }
    this.hud?.classList.remove("galaxy-hud--visible");
  }

  private createHud(): void {
    const hud = document.createElement("div");
    hud.className = "galaxy-hud";
    const text = document.createElement("span");
    text.className = "galaxy-hud-text";
    text.textContent = "DRAG 旋转 · WHEEL 缩放 · ESC 退出";
    const exit = document.createElement("button");
    exit.type = "button";
    exit.className = "galaxy-hud-exit";
    exit.textContent = "退出";
    exit.setAttribute("aria-label", "退出沉浸模式");
    exit.addEventListener("click", (e) => {
      e.stopPropagation();
      this.exitImmersive();
    });
    hud.append(text, exit);
    document.body.appendChild(hud); // fixed 定位,避开 hero 层叠上下文
    this.hud = hud;
  }
}
