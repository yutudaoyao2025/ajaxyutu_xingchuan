import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // 在语言协商之前处理旧的页脚链接和已带语言前缀的分享链接。
  async redirects() {
    return ["/christmas", "/zh/christmas", "/en/christmas"].map((source) => ({
      source,
      destination: "/christmas/index.html",
      permanent: true,
    }));
  },
  turbopack: {
    // 显式锁定项目根目录，避免上层目录的 lock 文件干扰工作区推断
    root: path.resolve(__dirname),
  },
};

export default nextConfig;
