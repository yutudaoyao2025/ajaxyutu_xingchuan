import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarDays, Clock, Tag } from "lucide-react";
import { MDXRemote } from "next-mdx-remote/rsc";
import { ReadingProgress } from "@/components/reading-progress";
import { Toc } from "@/components/toc";
import AmbientGalaxy from "@/components/ambient-galaxy";
import { mdxComponents } from "@/components/mdx/mdx-components";
import { mdxOptions } from "@/lib/mdx";
import { getAllPosts, getAdjacentPosts, getPost, type Post } from "@/lib/posts";
import { formatDate } from "@/lib/utils";
import { site } from "@/data/site";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pageAlternates } from "@/lib/seo";
import { locales, type Locale } from "@/lib/i18n/config";

export const dynamicParams = false;

/** 双语言 × 全部文章的组合静态参数 */
export function generateStaticParams() {
  const params: { locale: string; slug: string }[] = [];
  for (const locale of locales) {
    for (const post of getAllPosts(locale)) {
      params.push({ locale, slug: post.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const loc = locale as Locale;
  const dict = getDictionary(loc);
  const post = getPost(slug, loc);
  if (!post) return { title: dict.post.notFound };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: pageAlternates(loc, `/blog/${slug}`),
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.date,
      tags: post.tags,
      url: `${site.url}/${locale}/blog/${post.slug}`,
    },
  };
}

/** 上一篇 / 下一篇卡片 */
function AdjacentCard({
  post,
  type,
  dict,
  locale,
}: {
  post: Post;
  type: "prev" | "next";
  dict: ReturnType<typeof getDictionary>;
  locale: Locale;
}) {
  const isPrev = type === "prev";
  return (
    <Link
      href={`/blog/${post.slug}`}
      className={`card group flex flex-col gap-2 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lg ${
        isPrev ? "sm:items-start" : "sm:items-end sm:text-right"
      }`}
    >
      <span className="mono-label text-muted">{isPrev ? dict.post.prev : dict.post.next}</span>
      <span className="font-bold leading-snug tracking-tight transition-colors group-hover:text-brand">
        {post.title}
      </span>
      <span className="font-mono text-[11px] text-muted">{formatDate(post.date, locale)}</span>
    </Link>
  );
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const loc = locale as Locale;
  const dict = getDictionary(loc);
  const post = getPost(slug, loc);
  if (!post) notFound();

  const { prev, next } = getAdjacentPosts(slug, loc);

  return (
    <>
      {/* 静默星尘氛围背景(§7 L2,文章详情页):fixed z-0,内容 relative z-10 在其上 */}
      <AmbientGalaxy level="L2" />
      <div className="relative z-10">
        <ReadingProgress />

        <article className="mx-auto max-w-6xl px-6 pb-20 pt-28 md:pt-36">
        {/* 返回链接 */}
        <Link
          href="/blog"
          className="group inline-flex items-center gap-1.5 font-mono text-xs text-muted transition-colors hover:text-brand"
        >
          <ArrowLeft size={13} className="transition-transform group-hover:-translate-x-0.5" />
          {dict.post.back}
        </Link>

        {/* 文章头部 */}
        <header className="mt-8 max-w-3xl">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays size={13} />
              {formatDate(post.date, loc)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={13} />
              {post.readingTime} {dict.post.minRead}
            </span>
          </div>
          <h1 className="mt-5 text-3xl font-bold leading-tight tracking-tight md:text-4xl lg:text-[2.75rem]">
            {post.title}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-ink-soft">{post.excerpt}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-lg bg-brand-ghost px-2.5 py-1 font-mono text-[11px] text-brand"
              >
                <Tag size={10} />
                {tag}
              </span>
            ))}
          </div>
        </header>

        {/* 文件路径风格封面 */}
        <div
          className="relative mt-10 h-36 overflow-hidden rounded-2xl md:h-44"
          style={{ background: "linear-gradient(135deg, #262626, #0a0a0a)" }}
        >
          <div className="absolute inset-0 hero-grid" aria-hidden />
          <span className="absolute bottom-4 left-5 font-mono text-xs text-white/60">
            ~/content/posts/{locale === "en" ? "en/" : ""}{post.slug}.mdx
          </span>
        </div>

        {/* 正文 + 目录 */}
        <div className="mt-14 grid gap-12 xl:grid-cols-[minmax(0,1fr)_212px]">
          <div className="mdx-prose min-w-0">
            <MDXRemote
              source={post.content}
              components={mdxComponents}
              options={mdxOptions}
            />
          </div>
          <Toc headings={post.headings} />
        </div>

        {/* 上下篇导航 */}
        <nav className="mt-16 grid gap-4 border-t border-line pt-10 sm:grid-cols-2" aria-label={dict.post.adjacentNav}>
          {prev ? <AdjacentCard post={prev} type="prev" dict={dict} locale={loc} /> : <div />}
          {next ? (
            <AdjacentCard post={next} type="next" dict={dict} locale={loc} />
          ) : (
            <Link
              href="/blog"
              className="card group flex flex-col items-end gap-2 p-5 text-right transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lg"
            >
              <span className="mono-label text-muted">{dict.post.backToList}</span>
              <span className="inline-flex items-center gap-1.5 font-bold tracking-tight transition-colors group-hover:text-brand">
                {dict.post.browseAll}
                <ArrowRight size={14} />
              </span>
            </Link>
          )}
        </nav>
      </article>
      </div>
    </>
  );
}
