"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import GlobeFallback from "@/components/globe-fallback";

/**
 * 首屏 3D 挂载壳：
 * - next/dynamic + ssr:false：WebGL Canvas 不进 SSR 产物，首屏 HTML 先出、3D 后到。
 * - WebGL 可用性检测：不支持 WebGL 的环境（部分内置预览面板 / 禁用硬件加速的浏览器）
 *   回退到静态 SVG 3D 感兜底，避免首屏空白。
 * - useReducedMotion：尊重「减弱动效」偏好时同样走静态兜底。
 * - onReady → fade：等 R3F 首帧稳定后再淡入，避免初始化瞬间闪烁。
 */
const GlobeScene = dynamic(() => import("@/components/globe-scene"), { ssr: false });

function isWebGLAvailable(): boolean {
  if (typeof window === "undefined") return true; // SSR 阶段假定可用，避免闪烁
  try {
    const canvas = document.createElement("canvas");
    return !!(
      canvas.getContext("webgl2") ||
      canvas.getContext("webgl") ||
      canvas.getContext("experimental-webgl")
    );
  } catch {
    return false;
  }
}

export default function GlobeSceneWrapper() {
  const prefersReducedMotion = useReducedMotion();
  const [webglOk, setWebglOk] = useState<boolean | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [showFade, setShowFade] = useState(false);

  useEffect(() => {
    setWebglOk(isWebGLAvailable());
  }, []);

  useEffect(() => {
    if (isReady && !showFade) {
      /* 给 React 一次渲染机会，确保 Canvas 已在 DOM 中后再添加动画类 */
      const raf = requestAnimationFrame(() => setShowFade(true));
      return () => cancelAnimationFrame(raf);
    }
  }, [isReady, showFade]);

  /* 无 WebGL 或减弱动效 → 静态兜底 */
  const useStatic = prefersReducedMotion || webglOk === false;

  return (
    <div className="home-globe-shell" aria-hidden="true">
      {useStatic ? (
        <GlobeFallback />
      ) : (
        <div className={showFade ? "home-globe-fade" : "home-globe-hidden"}>
          <GlobeScene onReady={() => setIsReady(true)} />
        </div>
      )}
    </div>
  );
}
