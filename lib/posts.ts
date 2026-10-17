import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import GithubSlugger from "github-slugger";
import { defaultLocale, type Locale } from "./i18n/config";

/**
 * MDX 内容管线（构建期执行，仅在服务端使用）
 * - 读取 content/posts/*.mdx（中文）与 content/posts/en/*.mdx（英文）
 * - gray-matter 解析 frontmatter
 * - 自动提取 h2/h3 目录、slugify（与 rehype-slug 同算法，保证锚点一致）
 * - 估算阅读时长（中文 350 字/分钟 + 英文 220 词/分钟）
 */

const POSTS_DIR = path.join(process.cwd(), "content", "posts");
const EN_POSTS_DIR = path.join(POSTS_DIR, "en");

/** 不同语言的文章目录 */
function postsDir(locale: Locale): string {
  return locale === "en" ? EN_POSTS_DIR : POSTS_DIR;
}

export type Heading = {
  id: string;
  text: string;
  level: 2 | 3;
};

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  /** ISO 日期字符串，如 2026-10-05 */
  date: string;
  tags: string[];
  featured: boolean;
  /** MDX 原文（不含 frontmatter） */
  content: string;
  headings: Heading[];
  /** 阅读时长（分钟） */
  readingTime: number;
};

function stripCodeBlocks(markdown: string) {
  return markdown.replace(/```[\s\S]*?```/g, "");
}

/** 与 rehype-slug 保持一致的标题锚点算法 */
function slugifyHeadings(markdown: string): Heading[] {
  const slugger = new GithubSlugger();
  const headings: Heading[] = [];
  for (const rawLine of stripCodeBlocks(markdown).split("\n")) {
    const line = rawLine.trim();
    const matched = /^(#{2,3})\s+(.+)$/.exec(line);
    if (!matched) continue;
    const level = matched[1].length as 2 | 3;
    const text = matched[2]
      .replace(/`/g, "")
      .replace(/\*\*/g, "")
      .trim();
    if (!text) continue;
    headings.push({ id: slugger.slug(text), text, level });
  }
  return headings;
}

function calcReadingTime(text: string) {
  const cjkChars = (text.match(/[一-龥]/g) ?? []).length;
  const latinWords = (text.replace(/[一-龥]/g, " ").match(/[A-Za-z0-9_-]+/g) ?? []).length;
  const minutes = cjkChars / 350 + latinWords / 220;
  return Math.max(1, Math.round(minutes));
}

function readPost(slug: string, locale: Locale): Post | null {
  const filePath = path.join(postsDir(locale), `${slug}.mdx`);
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);
  const title = typeof data.title === "string" ? data.title : slug;
  const excerpt = typeof data.excerpt === "string" ? data.excerpt : "";
  const date = typeof data.date === "string" ? data.date : "";
  const tags = Array.isArray(data.tags) ? data.tags.map(String) : [];
  const featured = Boolean(data.featured);
  return {
    slug,
    title,
    excerpt,
    date,
    tags,
    featured,
    content,
    headings: slugifyHeadings(content),
    readingTime: calcReadingTime(stripCodeBlocks(content)),
  };
}

/** 全部文章，按日期倒序 */
const postsCaches = new Map<Locale, Post[]>();

export function getAllPosts(locale: Locale = defaultLocale): Post[] {
  const cached = postsCaches.get(locale);
  if (cached) return cached;

  const dir = postsDir(locale);
  if (!fs.existsSync(dir)) return [];
  const posts = fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => readPost(file.replace(/\.mdx$/, ""), locale))
    .filter((post): post is Post => post !== null)
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  // 生产环境缓存结果，避免构建期多次读盘解析；开发环境不缓存，保证内容热更新
  if (process.env.NODE_ENV === "production") {
    postsCaches.set(locale, posts);
  }
  return posts;
}

export function getPost(slug: string, locale: Locale = defaultLocale): Post | null {
  return readPost(slug, locale);
}

/** 全部标签（去重，按出现次数倒序） */
export function getAllTags(locale: Locale = defaultLocale): string[] {
  const counter = new Map<string, number>();
  for (const post of getAllPosts(locale)) {
    for (const tag of post.tags) {
      counter.set(tag, (counter.get(tag) ?? 0) + 1);
    }
  }
  return [...counter.entries()].sort((a, b) => b[1] - a[1]).map(([tag]) => tag);
}

/** 精选文章：优先 featured，不足 3 篇时用最新文章补齐 */
export function getFeaturedPosts(limit = 3, locale: Locale = defaultLocale): Post[] {
  const posts = getAllPosts(locale);
  const featured = posts.filter((post) => post.featured);
  const rest = posts.filter((post) => !post.featured);
  return [...featured, ...rest].slice(0, limit);
}

/** 上一篇（更新）与下一篇（更早），在同一语言内计算 */
export function getAdjacentPosts(
  slug: string,
  locale: Locale = defaultLocale,
): { prev: Post | null; next: Post | null } {
  const posts = getAllPosts(locale);
  const index = posts.findIndex((post) => post.slug === slug);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? posts[index - 1] : null,
    next: index < posts.length - 1 ? posts[index + 1] : null,
  };
}
