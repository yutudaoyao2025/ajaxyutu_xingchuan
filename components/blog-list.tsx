"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import type { Post } from "@/lib/posts";
import { PostCard } from "@/components/post-card";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

/** 博客列表：搜索 + 标签筛选 + 布局动画 */
export function BlogList({ posts, tags }: { posts: Post[]; tags: string[] }) {
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchTag = !activeTag || post.tags.includes(activeTag);
      const matchKeyword =
        !keyword ||
        post.title.toLowerCase().includes(keyword) ||
        post.excerpt.toLowerCase().includes(keyword) ||
        post.tags.some((tag) => tag.toLowerCase().includes(keyword));
      return matchTag && matchKeyword;
    });
  }, [posts, query, activeTag]);

  const reset = () => {
    setQuery("");
    setActiveTag(null);
  };

  return (
    <div>
      {/* 工具栏：搜索 + 标签 */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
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
            placeholder="搜索标题 / 摘要 / 标签…"
            aria-label="搜索文章"
            className="h-11 w-full rounded-xl border border-line bg-surface pl-10 pr-4 font-mono text-sm text-ink placeholder:text-muted/70 transition-colors focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
          />
        </div>

        <div className="flex flex-wrap gap-2 lg:justify-end" role="group" aria-label="标签筛选">
          <button
            type="button"
            onClick={() => setActiveTag(null)}
            aria-pressed={activeTag === null}
            className={cn(
              "rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors",
              activeTag === null
                ? "border-[#2563eb] bg-[#2563eb] text-white"
                : "border-line bg-surface text-muted hover:border-brand/40 hover:text-brand",
            )}
          >
            全部
          </button>
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveTag(activeTag === tag ? null : tag)}
              aria-pressed={activeTag === tag}
              className={cn(
                "rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors",
                activeTag === tag
                  ? "border-[#2563eb] bg-[#2563eb] text-white"
                  : "border-line bg-surface text-muted hover:border-brand/40 hover:text-brand",
              )}
            >
              #{tag}
            </button>
          ))}
        </div>
      </div>

      {/* 结果统计（无障碍实时区域） */}
      <p className="mt-9 font-mono text-xs text-muted" aria-live="polite">
        共 {filtered.length} 篇文章
        {activeTag ? ` · #${activeTag}` : ""}
        {query.trim() ? ` · 关键词「${query.trim()}」` : ""}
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
          <p className="font-mono text-sm text-muted">没有找到相关文章</p>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 font-mono text-xs text-ink-soft transition-colors hover:border-brand hover:text-brand"
          >
            <X size={12} />
            重置筛选
          </button>
        </div>
      )}
    </div>
  );
}
