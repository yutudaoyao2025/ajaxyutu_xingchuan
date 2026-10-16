"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * 全局主题系统（暗 / 亮双主题）
 *
 * - 通过 <html data-theme="dark|light"> 驱动，CSS 侧由 [data-theme] 覆盖语义色变量，
 *   零运行时样式计算开销（参考 zonora 同款方案）。
 * - 偏好持久化到 localStorage(moji-theme)；无存储时跟随系统 prefers-color-scheme，
 *   系统偏好变化时若用户未手动指定则自动同步。
 * - layout.tsx 的 <head> 内有联脚本提前设置 data-theme，避免首屏主题闪烁。
 */

export type Theme = "light" | "dark";

const STORAGE_KEY = "moji-theme";

/** 同构 useLayoutEffect：SSR 阶段降级为 useEffect（避免服务端渲染警告），客户端在首帧绘制前执行 */
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const ThemeContext = createContext<{ theme: Theme; toggle: () => void }>({
  theme: "dark",
  toggle: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

function getSystemTheme(): Theme {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

function getStoredTheme(): Theme | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === "light" || stored === "dark" ? stored : null;
  } catch {
    return null; // 隐私模式 / 存储被禁用:按系统偏好走
  }
}

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  /* 初始 dark 与 SSR 一致(避免 hydration mismatch);挂载后首帧 effect 立即校正:
     曾把「应用 effect」也用于持久化,它会先用旧 state(dark) 把 localStorage 覆盖回 dark,
     StrictMode 双跑后用户存储的亮主题偏好被篡改 -> 持久化只保留在 toggle 中 */
  const [theme, setTheme] = useState<Theme>("dark");

  /* 初始化:优先用户存储,其次系统偏好。用 useLayoutEffect 在浏览器首帧绘制前完成校正,
     亮主题用户不会看到「暗->亮」闪烁(C-1),主题按钮图标也不会错一帧(C-5) */
  useIsomorphicLayoutEffect(() => {
    setTheme(getStoredTheme() ?? getSystemTheme());
  }, []);

  /* 应用主题到 <html>(不写存储:存储只由用户主动 toggle 改变)。
     首次挂载跳过:layout.tsx 内联脚本已按同一数据源设好 data-theme,
     若此时用旧 state(dark) 再写一次,会在 520ms 过渡中制造「亮->暗->亮」双闪。
     注意:本 effect 与 layout.tsx themeInitScript 存在隐式依赖——
     一旦修改内联脚本的数据源逻辑,这里的守卫语义要同步复核 */
  const applied = useRef(false);
  useIsomorphicLayoutEffect(() => {
    if (!applied.current) {
      applied.current = true;
      return;
    }
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  /* 系统偏好变化：仅当用户未手动指定时跟随 */
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const handler = (e: MediaQueryListEvent) => {
      if (!getStoredTheme()) {
        setTheme(e.matches ? "light" : "dark");
      }
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const toggle = useCallback(() => {
    const next = theme === "dark" ? "light" : "dark";
    try {
      localStorage.setItem(STORAGE_KEY, next); // 仅用户主动切换才持久化
    } catch {
      /* 隐私模式:忽略持久化,当前会话仍生效 */
    }
    setTheme(next);
  }, [theme]);

  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}
