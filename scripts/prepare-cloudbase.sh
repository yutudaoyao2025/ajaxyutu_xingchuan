#!/usr/bin/env bash
# CloudBase 部署前置准备
#
# next build --turbopack（standalone 模式）**不会**把 public/ 与 .next/static/
# 复制进 .next/standalone/，CloudBase 云函数运行时拿不到这些资源会 404。
# 本脚本在构建后补齐，CI 与本地均可调用。
set -euo pipefail

echo "[cloudbase] 校验 standalone 产物..."
if [ ! -f ".next/standalone/server.js" ]; then
  echo "[cloudbase] ✗ 未找到 .next/standalone/server.js" >&2
  echo "[cloudbase]   请确认已设置 DEPLOY_TARGET=cloudbase 后再构建" >&2
  exit 1
fi

echo "[cloudbase] 复制静态资源..."
mkdir -p .next/standalone/.next
cp -r public .next/standalone/public
cp -r .next/static .next/standalone/.next/static

echo "[cloudbase] 校验 scf_bootstrap 换行符..."
if grep -q $'\r' scf_bootstrap 2>/dev/null; then
  echo "[cloudbase] ✗ scf_bootstrap 含 CRLF，部署后会报 exec format error" >&2
  exit 1
fi

echo "[cloudbase] ✓ 准备完成，可执行 tcb fn deploy"