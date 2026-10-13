"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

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
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored === "light" || stored === "dark" ? stored : null;
}

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");

  /* 初始化：优先用户存储，其次系统偏好 */
  useEffect(() => {
    setTheme(getStoredTheme() ?? getSystemTheme());
  }, []);

  /* 应用主题到 <html> 并持久化 */
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_KEY, theme);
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
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  }, []);

  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}
