import path from "node:path";
import type { NextConfig } from "next";

/**
 * 部署目标：CloudBase（腾讯云）/ Vercel
 *
 * 两者构建产物要求不同，用 DEPLOY_TARGET 区分：
 * - cloudbase：需要 standalone 产物 + 关闭 next/image 优化（云函数环境无 Sharp）
 * - vercel（默认）：保持Next.js 默认行为，Vercel 自己会处理图片优化
 *
 * 本地开发不设该变量，走vercel 分支，保证 `npm run dev` 与线上行为一致。
 */
const deployTarget = process.env.DEPLOY_TARGET ?? "vercel";
const isCloudBase = deployTarget === "cloudbase";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  // CloudBase HTTP 云函数要求独立可运行产物（不依赖完整 node_modules）
  ...(isCloudBase ? { output: "standalone" as const } : {}),

  images: {
    // 云函数环境没有 Sharp 二进制依赖，不关会导致构建/运行时报错
    // Vercel 自带图片优化，保持开启
    ...(isCloudBase ? { unoptimized: true } : {}),
  },

  turbopack: {
    // 显式锁定项目根目录，避免上层目录的 lock 文件干扰工作区推断
    root: path.resolve(__dirname),
  },
};

export default nextConfig;