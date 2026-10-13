"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { AmbientLevel } from "@/lib/galaxy/scene";

/**
 * 内页「静默星尘」氛围背景(设计文档 §7):
 * - fixed inset-0 / pointer-events:none / aria-hidden,永远在文字下层;
 * - preset="ambient":仅中性白灰墨、<= 0.32 透明、极慢自转、无交互、无彩色臂;
 * - L1 博客列表/项目/关于;L2 文章详情页(粒子再减半,移动端 L2 再减半);
 * - WebGL 不可用则不渲染(§7)。
 */

const GalaxyScene = dynamic(() => import("@/components/galaxy-scene"), { ssr: false });

function isWebGLAvailable(): boolean {
  if (typeof window === "undefined") return true; // SSR 阶段假定可用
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

export default function AmbientGalaxy({ level }: { level: AmbientLevel }) {
  const [webglOk, setWebglOk] = useState<boolean | null>(null);

  useEffect(() => {
    setWebglOk(isWebGLAvailable());
  }, []);

  /* WebGL 不可用 -> 不渲染 */
  if (webglOk === false) return null;

  return (
    <div className="ambient-galaxy" aria-hidden="true">
      <GalaxyScene preset="ambient" level={level} />
    </div>
  );
}
