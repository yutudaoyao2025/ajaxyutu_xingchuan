"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useTheme } from "@/components/theme-provider";

/**
 * 星川 · 首屏 3D 场景（科技黑 × 白，three.js 命令式）
 *
 * 为什么用命令式而非 react-three-fiber：
 * - R3F 在 Next 16 + React 19 下构建能过、Console 无错，但运行时场景静默不渲染；
 *   为求稳，改用 three 底层命令式（useEffect 内自建 renderer/scene/循环），
 *   开发/生产环境一致可靠。
 * - 主体：双层线框二十面体 + Fibonacci 球面粒子 + 倾斜光环 + 星点。
 * - 颜色随主题（暗=白线框+加法混合发光 / 亮=黑线框+正常混合）。
 * - 鼠标视差跟随（惯性 lerp）+ 2.2s 无操作回归缓慢自转。
 */

type GlobeSceneProps = {
  onReady?: () => void;
};

/* 模块级共享指针状态 */
const mousePos = { x: 0, y: 0 };
let lastMouseTime = 0;
const COUNT = 2600;
const STARS = 420;
const IDLE_MS = 2200;

function buildParticles(): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / COUNT);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = 1.74 + (Math.random() - 0.5) * 0.08;
    pos[i * 3] = Math.cos(theta) * Math.sin(phi) * r;
    pos[i * 3 + 1] = Math.cos(phi) * r;
    pos[i * 3 + 2] = Math.sin(theta) * Math.sin(phi) * r;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return geo;
}

function buildStars(): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(STARS * 3);
  for (let i = 0; i < STARS; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 16;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2;
  }
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return geo;
}

export default function GlobeScene({ onReady }: GlobeSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const { theme } = useTheme();
  const dark = theme === "dark";

  /* 用 ref 持有回调，避免 effect 因 onReady 标识变化重建 */
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    /* 主题联动配色 */
    const wire = dark ? 0xfafafa : 0x0a0a0a;
    const wireSoft = dark ? 0xa3a3a3 : 0x525252;
    const ptColor = dark ? 0xe5e5e5 : 0x262626;
    const blending = dark ? THREE.AdditiveBlending : THREE.NormalBlending;
    const ptOpacity = dark ? 0.72 : 0.5;
    const wireOpacity = dark ? 0.22 : 0.28;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      onReadyRef.current?.();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.z = 5;

    const group = new THREE.Group();
    scene.add(group);

    const disposables: (THREE.BufferGeometry | THREE.Material)[] = [];

    const gOuter = new THREE.IcosahedronGeometry(1.7, 1);
    const mOuter = new THREE.MeshBasicMaterial({
      color: wire,
      wireframe: true,
      transparent: true,
      opacity: wireOpacity,
    });
    disposables.push(gOuter, mOuter);
    group.add(new THREE.Mesh(gOuter, mOuter));

    const gInner = new THREE.IcosahedronGeometry(1.18, 2);
    const mInner = new THREE.MeshBasicMaterial({
      color: wireSoft,
      wireframe: true,
      transparent: true,
      opacity: 0.12,
    });
    disposables.push(gInner, mInner);
    group.add(new THREE.Mesh(gInner, mInner));

    const gPts = buildParticles();
    const mPts = new THREE.PointsMaterial({
      size: 0.02,
      color: ptColor,
      transparent: true,
      opacity: ptOpacity,
      blending,
      depthWrite: false,
    });
    disposables.push(gPts, mPts);
    group.add(new THREE.Points(gPts, mPts));

    const gRing = new THREE.TorusGeometry(2.24, 0.008, 16, 128);
    const mRing = new THREE.MeshBasicMaterial({
      color: wireSoft,
      transparent: true,
      opacity: 0.3,
    });
    const ring = new THREE.Mesh(gRing, mRing);
    ring.rotation.x = Math.PI / 2.6;
    disposables.push(gRing, mRing);
    group.add(ring);

    const gStars = buildStars();
    const mStars = new THREE.PointsMaterial({
      size: 0.016,
      color: 0xa3a3a3,
      transparent: true,
      opacity: dark ? 0.5 : 0.4,
      blending: dark ? THREE.AdditiveBlending : THREE.NormalBlending,
      depthWrite: false,
    });
    disposables.push(gStars, mStars);
    scene.add(new THREE.Points(gStars, mStars));

    const setSize = () => {
      const w = mount.clientWidth || window.innerWidth;
      const h = mount.clientHeight || window.innerHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const s = Math.min(Math.max(w, 850) / 1440, 1);
      group.scale.set(s, s, s);
    };
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.inset = "0";
    mount.appendChild(renderer.domElement);
    setSize();

    const clock = new THREE.Clock();
    const target = { x: 0, y: 0 };
    let baseY = 0;
    let raf = 0;
    let reported = false;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const d = Math.min(clock.getDelta(), 0.1);
      const idle = performance.now() - lastMouseTime > IDLE_MS;
      if (idle) {
        target.x += (0 - target.x) * 0.01;
        target.y += (0 - target.y) * 0.01;
      } else {
        target.x += (mousePos.y * 0.5 - target.x) * 0.045;
        target.y += (mousePos.x * 0.5 - target.y) * 0.045;
      }
      baseY += d * (idle ? 0.05 : 0.02);
      group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, target.x * 0.4, 0.05);
      group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, baseY + target.y, 0.05);
      renderer.render(scene, camera);
      if (!reported) {
        reported = true;
        onReadyRef.current?.();
      }
    };
    animate();

    const onResize = () => setSize();
    window.addEventListener("resize", onResize);

    const onMouse = (e: MouseEvent) => {
      mousePos.x = (e.clientX / window.innerWidth) * 2 - 1;
      mousePos.y = -(e.clientY / window.innerHeight) * 2 + 1;
      lastMouseTime = performance.now();
    };
    window.addEventListener("mousemove", onMouse);

    const onVisibility = () => {
      if (document.visibilityState === "visible") lastMouseTime = performance.now();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMouse);
      document.removeEventListener("visibilitychange", onVisibility);
      disposables.forEach((x) => x.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [dark]);

  return <div ref={mountRef} style={{ position: "absolute", inset: 0 }} aria-hidden="true" />;
}
