"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * 诗词阅读弹窗（关于页 READING 区）
 *
 * 交互：点击列表项 → 屏幕中央弹出全文 → 点遮罩 / 关闭按钮 / Esc 关闭。
 * 数据由服务端页面 pick 成纯字符串后传入，本组件只负责展示与交互，
 * 保持客户端边界尽可能靠叶子节点。
 *
 * 设计约束（遵循 AGENTS.md）：
 * - 只用语义色令牌（bg-paper / text-ink / border-line / brand / muted）
 * - 动效只用 transform / opacity，缓动统一 cubic-bezier(0.22, 1, 0.36, 1)
 * - 尊重 prefers-reduced-motion（Tailwind motion-reduce 前缀）
 * - 无障碍：role=dialog + aria-modal + Esc + 关闭时焦点归还触发元素
 */

export type ReadingCard = {
  title: string;
  author: string;
  year: string;
  /** 已按 locale pick 好的正文，一行一句 */
  lines: string[];
  /** 已按 locale pick 好的创作背景 */
  background: string;
};

type ReadingDialogProps = {
  items: ReadingCard[];
  labels: {
    hint: string;
    close: string;
    writtenIn: string;
    background: string;
  };
};

export function ReadingDialog({ items, labels }: ReadingDialogProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  /** 记录触发打开的元素，关闭时把焦点还回去 */
  const triggerRef = useRef<HTMLElement | null>(null);

  const active = activeIndex === null ? null : items[activeIndex];

  /* 滚动锁 + Esc 关闭 + 焦点管理 */
  useEffect(() => {
    if (activeIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveIndex(null);
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      // 焦点归还给打开弹窗的那张卡片
      triggerRef.current?.focus();
    };
  }, [activeIndex]);

  const open = (index: number, event: React.MouseEvent<HTMLButtonElement>) => {
    triggerRef.current = event.currentTarget;
    setActiveIndex(index);
  };

  return (
    <>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {items.map((item, index) => (
          <button
            key={item.title}
            type="button"
            onClick={(event) => open(index, event)}
            aria-haspopup="dialog"
            className="group flex w-full items-baseline gap-3 rounded-xl border border-line px-4 py-3 text-left transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-brand/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand motion-reduce:transition-none"
          >
            <span className="font-mono text-xs text-brand">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="text-sm text-ink-soft transition-colors group-hover:text-ink">
              {item.title}
            </span>
            <span className="ml-auto shrink-0 font-mono text-[11px] text-muted">
              {item.author}
            </span>
          </button>
        ))}
      </div>

      <p className="mt-3 font-mono text-[11px] text-muted">{labels.hint}</p>

      {active && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reading-dialog-title"
        >
          {/* 遮罩：点击关闭；固定黑 60%，不随主题反转（避免暗色主题下变灰） */}
          <div
            className="absolute inset-0 bg-overlay/60 transition-opacity duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            onClick={() => setActiveIndex(null)}
            aria-hidden
          />

          {/* 内容卡：屏幕居中，滚动区域内可查阅长诗（如满江红） */}
          <div
            className={cn(
              "card relative z-10 w-full max-w-2xl overflow-hidden shadow-2xl",
              "max-h-[min(85vh,720px)] overflow-y-auto",
              "animate-[dialog-in_240ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none",
            )}
          >
            {/* 顶部：编号 + 关闭 */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-paper px-6 py-4">
              <span className="mono-label text-brand">
                {String((activeIndex ?? 0) + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
              </span>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setActiveIndex(null)}
                aria-label={labels.close}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-line text-muted transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand motion-reduce:transition-none"
              >
                <X size={16} />
              </button>
            </div>

            {/* 诗题 + 元信息 */}
            <div className="px-6 pt-7 sm:px-9">
              <h3
                id="reading-dialog-title"
                className="font-serif text-2xl font-bold tracking-tight text-ink sm:text-[28px]"
              >
                {active.title}
              </h3>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-muted">
                <span>{active.author}</span>
                <span className="h-3 w-px bg-line" aria-hidden />
                <span>
                  {labels.writtenIn} {active.year}
                </span>
              </div>
            </div>

            {/* 正文：宋体、行距舒展，逐句成行；竖排装饰线用品牌色 */}
            <div className="px-6 pb-8 pt-6 sm:px-9">
              <div className="border-l-2 border-brand/70 pl-5 sm:pl-6">
                {active.lines.map((line, lineIndex) => (
                  <p
                    key={lineIndex}
                    className="font-serif text-[17px] leading-[2] text-ink-soft sm:text-lg"
                  >
                    {line}
                  </p>
                ))}
              </div>

              {/* 创作背景 */}
              <div className="mt-8 border-t border-line pt-5">
                <p className="mono-label text-muted">{labels.background}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted">{active.background}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
