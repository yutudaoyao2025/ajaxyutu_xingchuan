"use client";

import { useEffect } from "react";

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
};

/**
 * 已发起过预热的 URL。模块级集合，两个作用：
 * 1. dev 的 StrictMode 会双调用 effect，没有它同一批请求会发两遍
 * 2. 首页与列表页可能预热同一篇文章（如首页精选的 3 篇），跨页面也不重复请求
 */
const warmed = new Set<string>();

/**
 * 开发态路由预热（仅 dev 生效）
 *
 * 背景：Next.js 开发模式是**按需编译**的。首次进入某个路由时，Turbopack 才编译该路由
 * 及其依赖（MDX 管线、shiki、mdx 组件……），本机实测首次点击文章要等 8 秒，界面左下角
 * 出现 Turbopack 的「Rendering…」指示；编译过一次之后再次进入就是毫秒级。
 *
 * 方案：用户停留在博客列表的这几秒里（挑文章必然要扫一眼列表），在空闲时机把各文章路由
 * 依次请求一遍，让编译提前发生。用户真正点击时路由已是热的——实测首次点击从 8s 降到 0.6s。
 *
 * 为什么只在 dev：生产环境文章是构建期静态预渲染的，且 next/link 会对进入视口的链接做
 * prefetch（RSC 负载），无需也不该再重复发整页请求。
 *
 * 无害化：全部 catch 掉失败；组件返回 null，不产出任何 DOM；卸载时取消未开始的请求。
 */
export function RouteWarmup({ urls }: { urls: string[] }) {
  // 用 join 作为依赖，避免父组件每次渲染传入新数组导致 effect 反复执行
  const key = urls.join(",");

  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;

    let cancelled = false;
    let timer: number | undefined;

    const warm = async () => {
      for (const url of key ? key.split(",") : []) {
        if (cancelled) return;
        if (warmed.has(url)) continue;
        warmed.add(url);
        try {
          await fetch(url, { priority: "low" });
        } catch {
          // 预热失败不影响正常浏览，用户点击时仍会走正常编译流程
        }
        // 逐篇错开，避免连续请求抢满 dev 服务的编译队列
        await new Promise((resolve) => window.setTimeout(resolve, 100));
      }
    };

    const idleWindow = window as IdleWindow;
    if (typeof idleWindow.requestIdleCallback === "function") {
      idleWindow.requestIdleCallback(() => void warm(), { timeout: 1500 });
    } else {
      timer = window.setTimeout(() => void warm(), 400);
    }

    return () => {
      cancelled = true;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [key]);

  return null;
}
