import path from "node:path";
import type { NextConfig } from "next";

/**
 * 部署目标
 *
 * 三种构建产物形态，用 DEPLOY_TARGET 区分：
 * - static（默认）：`output: 'export'` 纯静态导出，产物只有几 MB，
 *   可放到任何静态托管（CloudBase 静态托管 / OSS / Pages），国内可访问。
 *   代价：proxy.ts 语言协商中间件失效，需改用客户端重定向兜底。
 * - cloudbase：standalone 产物，给 HTTP 云函数用（当前受上传体积限制，暂缓）
 * - vercel：Next.js 默认行为，Vercel 自动处理
 *
 * 本地开发不设该变量，走 static 分支。
 */
const deployTarget = process.env.DEPLOY_TARGET ?? "static";
const isStatic = deployTarget === "static";
const isCloudBase = deployTarget === "cloudbase";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,

  ...(isStatic
    ? {
        // 纯静态导出：构建时生成所有 HTML，无需 Node 运行时
        output: "export" as const,
        // 静态导出不支持 next/image 的服务端优化，直接用原始图片
        images: { unoptimized: true },
      }
    : {}),

  ...(isCloudBase ? { output: "standalone" as const } : {}),

  ...(!isStatic
    ? {
        images: {
          ...(isCloudBase ? { unoptimized: true } : {}),
        },
      }
    : {}),

  turbopack: {
    // 显式锁定项目根目录，避免上层目录的 lock 文件干扰工作区推断
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
