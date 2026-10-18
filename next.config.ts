import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  turbopack: {
    // 显式锁定项目根目录，避免上层目录的 lock 文件干扰工作区推断
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
