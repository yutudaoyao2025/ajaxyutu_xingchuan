"use client";

import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import type { Post } from "@/lib/posts";
import { formatDateShort } from "@/lib/utils";
import { warmRoute } from "@/lib/route-warm";

/* 文章封面渐变色板（科技黑 × 白灰阶，由 slug 稳定散列选取） */
const coverGradients = [
  "linear-gradient(135deg, #262626 0%, #0a0a0a 100%)",
  "linear-gradient(135deg, #404040 0%, #171717 100%)",
  "linear-gradient(135deg, #171717 0%, #262626 100%)",
  "linear-gradient(135deg, #0a0a0a 0%, #404040 100%)",
  "linear-gradient(135deg, #2e2e2e 0%, #141414 100%)",
];

function gradientFor(slug: string) {
  let hash = 0;
  for (const char of slug) {
    hash = (hash * 31 + char.charCodeAt(0)) % 9973;
  }
  return coverGradients[hash % coverGradients.length];
}

export function PostCard({
  post,
  variant = "featured",
}: {
  post: Post;
  variant?: "featured" | "compact";
}) {
  const href = `/blog/${post.slug}`;

  /* 开发态意图预热：鼠标悬停或键盘聚焦即提前编译该路由（仅 dev 生效，见 lib/route-warm） */
  const prefetchOnIntent = {
    onMouseEnter: () => warmRoute(href),
    onFocus: () => warmRoute(href),
  };

  if (variant === "compact") {
    return (
      <article className="group">
        <Link
          href={href}
          {...prefetchOnIntent}
          className="flex flex-col gap-4 border-b border-line py-7 transition-colors md:flex-row md:items-center md:gap-10"
        >
          {/* 左：日期与时长 */}
          <div className="flex shrink-0 items-center gap-3 md:w-36 md:flex-col md:items-start md:gap-1.5">
            <time dateTime={post.date} className="font-mono text-sm font-medium text-brand">
              {formatDateShort(post.date)}
            </time>
            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted">
              <Clock size={11} />
              {post.readingTime} min
            </span>
          </div>

          {/* 中：标题与摘要 */}
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-bold leading-snug tracking-tight text-pop transition-opacity group-hover:opacity-70">
              {post.title}
            </h3>
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
              {post.excerpt}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {post.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-brand-ghost px-2 py-0.5 font-mono text-[10px] text-brand"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          <ArrowUpRight
            size={18}
            className="hidden shrink-0 text-muted transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand md:block"
          />
        </Link>
      </article>
    );
  }

  return (
    <article className="card group h-full overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-[0_16px_40px_-16px_rgba(0,0,0,0.25)]">
      <Link href={href} {...prefetchOnIntent} className="flex h-full flex-col">
        {/* 渐变封面 */}
        <div
          className="relative h-36 shrink-0 overflow-hidden"
          style={{ background: gradientFor(post.slug) }}
        >
          <div className="absolute inset-0 hero-grid opacity-60" aria-hidden />
          <span className="absolute bottom-3 left-4 font-mono text-[11px] text-white/70">
            posts/{post.slug}.mdx
          </span>
          {post.featured && (
            <span className="absolute right-3 top-3 rounded-md bg-white/15 px-2 py-0.5 font-mono text-[10px] text-white backdrop-blur-sm">
              FEATURED
            </span>
          )}
        </div>

        {/* 卡片内容 */}
        <div className="flex flex-1 flex-col gap-3 p-5">
          <div className="flex items-center gap-3 font-mono text-[11px] text-muted">
            <time dateTime={post.date}>{formatDateShort(post.date)}</time>
            <span className="h-1 w-1 rounded-full bg-line-strong" />
            <span className="inline-flex items-center gap-1">
              <Clock size={11} />
              {post.readingTime} min
            </span>
          </div>
          <h3 className="text-lg font-bold leading-snug tracking-tight text-pop transition-opacity group-hover:opacity-70">
            {post.title}
          </h3>
          <p className="line-clamp-2 text-sm leading-relaxed text-muted">{post.excerpt}</p>
          <div className="mt-auto flex items-center justify-between pt-2">
            <div className="flex flex-wrap gap-1.5">
              {post.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-brand-ghost px-2 py-0.5 font-mono text-[10px] text-brand"
                >
                  #{tag}
                </span>
              ))}
            </div>
            <ArrowUpRight
              size={16}
              className="text-muted transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand"
            />
          </div>
        </div>
      </Link>
    </article>
  );
}
