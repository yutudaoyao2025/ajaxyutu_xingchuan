"use client";

import { useEffect, useRef } from "react";
import { useTheme } from "@/components/theme-provider";
import {
  GalaxyScene as GalaxySceneImpl,
  type AmbientLevel,
  type GalaxyPreset,
} from "@/lib/galaxy/scene";

/**
 * 星川 · 知识星系 —— three.js 命令式场景的 React 挂载层。
 *
 * - 框架无关的 GalaxyScene 在 useEffect 内创建 / dispose,React 只负责生命周期;
 * - 主题由 useTheme 驱动,变化时调 scene.setTheme(uniform + blending 切换,零重建);
 * - preset: "hero" 首屏完整星系 / "ambient" 内页静默星尘(§7)。
 */

type GalaxySceneProps = {
  preset?: GalaxyPreset;
  level?: AmbientLevel;
  /** §6.1 可选「可交互静态版」;默认 false(减弱动效由 wrapper 走 SVG 兜底) */
  reducedMotion?: boolean;
  onReady?: () => void;
};

export default function GalaxyScene({
  preset = "hero",
  level,
  reducedMotion = false,
  onReady,
}: GalaxySceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<GalaxySceneImpl | null>(null);
  const { theme } = useTheme();
  const dark = theme === "dark";

  /* 用 ref 持有回调,避免 effect 因 onReady 标识变化重建场景 */
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    let scene: GalaxySceneImpl | null = null;
    try {
      scene = new GalaxySceneImpl({
        preset,
        level,
        dark,
        reducedMotion,
        onReady: () => onReadyRef.current?.(),
      });
      scene.init(mount);
    } catch {
      /* 初始化异常:清理并放行,让上层兜底逻辑接管 */
      scene?.dispose();
      sceneRef.current = null;
      onReadyRef.current?.();
      return;
    }
    sceneRef.current = scene;
    return () => {
      sceneRef.current = null;
      scene?.dispose();
    };
    // dark 由下方单独 effect 处理,避免主题切换重建场景
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset, level, reducedMotion]);

  useEffect(() => {
    sceneRef.current?.setTheme(dark);
  }, [dark]);

  return <div ref={mountRef} className="galaxy-mount" aria-hidden="true" />;
}
