"use client";

/**
 * 开发态路由预热的底层工具（被 RouteWarmup 组件与 PostCard 的 hover 意图共用）
 *
 * 背景与方案见 docs/performance.md：Next 开发模式按需编译，首次点击文章要等秒级，
 * 利用用户浏览列表的时间差提前把路由「跑热」。
 *
 * 面向「上百篇博客」的扩展性设计：
 * 1. **按页预热**：只预热当前页 + 往后 LOOKAHEAD_PAGES 页，而不是全站。
 *    博客上百篇后，全量预热会产生上百个请求与上百秒编译量，把 dev 服务的编译队列
 *    占满，反而拖慢用户自己的点击。
 * 2. **意图预热兜底**：鼠标悬停 / 键盘聚焦某张卡片时预热那一篇——精确、零浪费，
 *    对第 50 页的文章同样生效，不受按页限制影响。
 * 3. **去重**：模块级 Set 保证同一路由只请求一次（顺带解决 StrictMode 双调用）。
 */

/** 已发起过预热的 URL */
const warmed = new Set<string>();

/** 是否处于开发模式；生产环境直接短路（静态预渲染 + Link prefetch 已覆盖） */
const enabled = process.env.NODE_ENV === "development";

/** 博客列表每页条数（与分页计划一致：超过 5 篇即分页） */
export const PAGE_SIZE = 5;

/**
 * 预热「往后看几页」。
 * 取 1 的理由：当前页覆盖用户屏幕上能看到的全部卡片（一屏 ≈ 5 条），
 *   再往后 1 页覆盖一次翻页操作；实测每篇编译 0.5-1.5s，
 *   5 篇 ≈ 3-8s 编译量、10 篇 ≈ 6-15s，都落在一次列表浏览的时间窗内。
 *   取 2（15 篇）收益递减但编译量再涨 50%，故不取。
 */
export const LOOKAHEAD_PAGES = 1;

/** 单次预热请求的错开间隔(ms)：避免连续请求抢满 dev 编译队列 */
export const WARM_STAGGER_MS = 100;

/**
 * 预热单个路由。已预热过 / 非开发环境 / 页面在后台（tab 不可见）时静默跳过。
 * 失败一律吞掉——预热是优化，不是功能，绝不能影响正常浏览。
 */
export function warmRoute(url: string): void {
  if (!enabled || !url || warmed.has(url)) return;
  // 后台标签页不预热：没人看得见，却会白白占用 dev 服务 CPU
  if (typeof document !== "undefined" && document.hidden) return;

  warmed.add(url);
  void fetch(url, { priority: "low" }).catch(() => {
    // 忽略：用户点击时仍会走正常的按需编译
  });
}

/**
 * 计算「当前页 + 往后 LOOKAHEAD_PAGES 页」对应的路由。
 *
 * @param urls      该语言的完整文章顺序列表（倒序，最新在前）
 * @param currentPage 当前页码，从 0 开始；将来接入分页时由页面传入
 * @returns 最多 (LOOKAHEAD_PAGES + 1) * PAGE_SIZE 个路由
 */
export function planWarmTargets(urls: string[], currentPage = 0): string[] {
  const start = Math.max(0, currentPage) * PAGE_SIZE;
  const count = (LOOKAHEAD_PAGES + 1) * PAGE_SIZE;
  return urls.slice(start, start + count);
}

/** 已预热过的路由数量（测试与调试用） */
export function warmedCount(): number {
  return warmed.size;
}
