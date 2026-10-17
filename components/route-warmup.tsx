"use client";

import { useEffect } from "react";
import { planWarmTargets, warmRoute, WARM_STAGGER_MS } from "@/lib/route-warm";

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
};

/**
 * 开发态路由预热（仅 dev 生效，无 DOM 输出）
 *
 * 进入首页 / 博客列表后，在浏览器空闲时把「当前页 + 往后一页」的文章路由逐个请求
 * 一遍，让 Turbopack 提前完成最贵的那部分编译（路由 + MDX 管线 + shiki）。
 * 实测首次点击从 8043ms 降到 515-882ms。
 *
 * 为什么不全站预热：博客上百篇后，全量会产生上百个请求与上百秒编译量，把 dev 服务的
 * 编译队列占满，反而拖慢用户自己的点击。按页预热 + 卡片的 hover 意图预热
 * （见 PostCard）兼顾覆盖度与开销。
 */
export function RouteWarmup({
  urls,
  currentPage = 0,
}: {
  /** 该语言的完整文章顺序列表 */
  urls: string[];
  /** 当前页码，从 0 开始；接入分页后由页面传入 */
  currentPage?: number;
}) {
  // 用 join 作为依赖，避免父组件重渲染传入新数组导致 effect 反复执行
  const key = urls.join(",");

  useEffect(() => {
    if (process.env.NODE_ENV !== "development") return;

    let cancelled = false;
    let timer: number | undefined;
    const targets = planWarmTargets(key ? key.split(",") : [], currentPage);

    const warm = async () => {
      for (const url of targets) {
        if (cancelled) return;
        warmRoute(url);
        // 逐篇错开，避免连续请求抢满 dev 服务的编译队列
        await new Promise((resolve) => window.setTimeout(resolve, WARM_STAGGER_MS));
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
  }, [key, currentPage]);

  return null;
}
