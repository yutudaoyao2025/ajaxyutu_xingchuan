"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Search, X } from "lucide-react";
import type { Post } from "@/lib/posts";
import { PostCard } from "@/components/post-card";
import { cn } from "@/lib/utils";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { locales, type Locale } from "@/lib/i18n/config";

const EASE = [0.22, 1, 0.36, 1] as const;
const TAG_PREVIEW = 6; // 默认展示的标签数（其余收进「更多」选择器）

/** 博客列表：搜索 + 标签选择器（可多选） + 布局动画 */
export function BlogList({ posts, tags }: { posts: Post[]; tags: string[] }) {
  const params = useParams();
  const locale = (typeof params.locale === "string" && locales.includes(params.locale as Locale)
    ? params.locale
    : "zh") as Locale;
  const dict = getDictionary(locale).blog;

  const [query, setQuery] = useState("");
  const [activeTags, setActiveTags] = useState<string[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  /* 点击外部关闭标签选择面板 */
  useEffect(() => {
    if (!pickerOpen) return;
    const onDown = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setPickerOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [pickerOpen]);

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchTag =
        activeTags.length === 0 || activeTags.some((tag) => post.tags.includes(tag));
      const matchKeyword =
        !keyword ||
        post.title.toLowerCase().includes(keyword) ||
        post.excerpt.toLowerCase().includes(keyword) ||
        post.tags.some((tag) => tag.toLowerCase().includes(keyword));
      return matchTag && matchKeyword;
    });
  }, [posts, query, activeTags]);

  const toggleTag = (tag: string) =>
    setActiveTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  const reset = () => {
    setQuery("");
    setActiveTags([]);
  };

  const previewTags = tags.slice(0, TAG_PREVIEW);

  return (
    <div>
      {/* 工具栏：搜索框 + 标签选择器（同一行、水平对齐） */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-sm">
          <Search
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={dict.search}
            aria-label={dict.searchLabel}
            className="h-11 w-full rounded-xl border border-line bg-surface pl-10 pr-4 font-mono text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
          />
        </div>

        {/* 标签选择器 */}
        <div
          ref={pickerRef}
          className="relative flex flex-wrap items-center gap-2 lg:justify-end"
          role="group"
          aria-label={dict.tagLabel}
        >
          {/* 已选标签 chips（可点 × 移除） */}
          {activeTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => toggleTag(tag)}
              className="group inline-flex items-center gap-1 rounded-lg border border-[#2563eb] bg-[#2563eb] px-2.5 py-1.5 font-mono text-xs text-white transition-colors"
            >
              #{tag}
              <X size={11} className="opacity-70 transition-opacity group-hover:opacity-100" />
            </button>
          ))}

          {/* 未选中时展示前几个预览标签 */}
          {activeTags.length === 0 &&
            previewTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className="rounded-lg border border-line bg-surface px-2.5 py-1.5 font-mono text-xs text-muted transition-colors hover:border-pop/40 hover:text-pop"
              >
                #{tag}
              </button>
            ))}

          {/* 更多 / 已选数 */}
          <button
            type="button"
            onClick={() => setPickerOpen((open) => !open)}
            aria-expanded={pickerOpen}
            className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 font-mono text-xs text-ink-soft transition-colors hover:border-brand/40 hover:text-brand"
          >
            {activeTags.length > 0 ? `${dict.selected} ${activeTags.length}` : dict.more}
            <ChevronDown size={12} className={cn("transition-transform", pickerOpen && "rotate-180")} />
          </button>

          {/* 标签选择面板（多选） */}
          <AnimatePresence>
            {pickerOpen && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="absolute right-0 top-full z-20 mt-2 w-72 max-w-[82vw] rounded-xl border border-line bg-surface p-3 shadow-2xl"
              >
                <p className="mono-label mb-2.5 text-muted">{dict.pickTags}</p>
                <div className="flex max-h-60 flex-wrap gap-2 overflow-y-auto">
                  {tags.map((tag) => {
                    const active = activeTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        aria-pressed={active}
                        className={cn(
                          "rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-colors",
                          active
                            ? "border-[#2563eb] bg-[#2563eb] text-white"
                            : "border-line bg-transparent text-muted hover:border-pop/40 hover:text-pop",
                        )}
                      >
                        #{tag}
                      </button>
                    );
                  })}
                </div>
                {activeTags.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTags([])}
                    className="mt-3 font-mono text-xs text-muted transition-colors hover:text-ink"
                  >
                    {dict.clear}
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 结果统计（无障碍实时区域） */}
      <p className="mt-6 font-mono text-xs text-muted" aria-live="polite">
        {filtered.length}
        {dict.resultUnit}
        {activeTags.length > 0 ? ` · ${activeTags.map((tag) => `#${tag}`).join(" ")}` : ""}
        {query.trim() ? ` · ${query.trim()}` : ""}
      </p>

      {/* 文章列表 */}
      {filtered.length > 0 ? (
        <motion.div layout className="mt-2">
          <AnimatePresence mode="popLayout">
            {filtered.map((post) => (
              <motion.div
                key={post.slug}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: EASE }}
              >
                <PostCard post={post} variant="compact" />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="mt-6 flex flex-col items-center gap-4 rounded-2xl border border-dashed border-line-strong py-16 text-center">
          <p className="font-mono text-sm text-muted">{dict.noResult}</p>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 font-mono text-xs text-ink-soft transition-colors hover:border-brand hover:text-brand"
          >
            <X size={12} />
            {dict.clearFilters}
          </button>
        </div>
      )}
    </div>
  );
}
