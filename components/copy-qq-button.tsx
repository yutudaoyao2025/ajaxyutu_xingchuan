"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { QqIcon } from "@/components/icons";

/**
 * QQ 号一键复制按钮（关于页档案卡社交图标行）
 *
 * 复用 CodeBlock 的复制模式：clipboard API + execCommand 降级，
 * 复制成功短暂显示勾选反馈。客户端边界推到叶子节点。
 */
export function CopyQqButton({
  qq,
  labels,
}: {
  qq: string;
  labels: { copy: string; copied: string };
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(qq);
    } catch {
      // 降级：非安全上下文下 clipboard API 不可用
      const textarea = document.createElement("textarea");
      textarea.value = qq;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? labels.copied : `${labels.copy} ${qq}`}
        title={copied ? labels.copied : `${labels.copy} ${qq}`}
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-muted transition-colors hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      >
        {copied ? <Check size={15} className="text-emerald-500" /> : <QqIcon size={15} />}
      </button>

      {/* 复制成功浮层提示：屏幕中部偏上，不拦截交互 */}
      {copied && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed left-1/2 top-24 z-[60] -translate-x-1/2 animate-[dialog-in_240ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none"
        >
          <div className="flex items-center gap-2 rounded-xl border border-line bg-paper px-4 py-2.5 shadow-lg">
            <Check size={15} className="text-emerald-500" aria-hidden />
            <span className="text-sm font-medium text-ink">{labels.copied}</span>
            <span className="font-mono text-xs text-muted">{qq}</span>
          </div>
        </div>
      )}
    </>
  );
}
