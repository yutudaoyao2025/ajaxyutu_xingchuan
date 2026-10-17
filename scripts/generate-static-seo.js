/**
 * 静态导出模式下生成 robots.txt 与 sitemap.xml 到 out/ 目录
 *
 * 背景：Next 的 Route Handler（app/robots.ts、app/sitemap.ts）依赖运行时，
 * `output: 'export'` 不支持，会报
 *   export const dynamic = "force-static" not configured on route "/robots.txt"
 *
 * 本脚本在 next build 之后执行，把同样内容写成静态文件。
 * 用法：node scripts/generate-static-seo.js
 */
const fs = require("node:fs");
const path = require("node:path");

const base = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
const outDir = path.join(process.cwd(), "out");

if (!fs.existsSync(outDir)) {
  console.error("[static-seo] ✗ 未找到 out/ 目录，请先执行 npm run build");
  process.exit(1);
}

// ---------- 读取文章 ----------
const postsDir = path.join(process.cwd(), "content", "posts");
const files = fs.existsSync(postsDir)
  ? fs.readdirSync(postsDir).filter((f) => f.endsWith(".mdx"))
  : [];

const posts = [];
for (const f of files) {
  const text = fs.readFileSync(path.join(postsDir, f), "utf8");
  const fm = text.match(/^---\n([\s\S]*?)\n---/);
  if (!fm) continue;
  const slug = (fm[1].match(/slug:\s*["']?([\w-]+)/) || [])[1] || f.replace(/\.mdx$/, "");
  const rawDate = (fm[1].match(/date:\s*["']?([\dT:.+\-Z]+)/) || [])[1];
  posts.push({ slug, date: rawDate ? new Date(rawDate) : null });
}

const locales = ["zh", "en"];
const entries = [];

for (const locale of locales) {
  const prefix = `/${locale}`;
  entries.push({ url: `${base}${prefix}`, cf: "weekly", p: 1 });
  entries.push({ url: `${base}${prefix}/blog`, cf: "weekly", p: 0.9 });
  entries.push({ url: `${base}${prefix}/projects`, cf: "monthly", p: 0.8 });
  entries.push({ url: `${base}${prefix}/about`, cf: "monthly", p: 0.7 });
  for (const post of posts) {
    entries.push({
      url: `${base}${prefix}/blog/${post.slug}`,
      lm: post.date && !isNaN(post.date) ? post.date : null,
      cf: "monthly",
      p: 0.6,
    });
  }
}

// ---------- robots.txt ----------
const robots = `# robots.txt for ${base}
User-agent: *
Allow: /

Sitemap: ${base}/sitemap.xml
`;

fs.writeFileSync(path.join(outDir, "robots.txt"), robots, "utf8");

// ---------- sitemap.xml ----------
const sitemap =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  entries
    .map(
      (e) =>
        `  <url>\n` +
        `    <loc>${e.url}</loc>` +
        (e.lm ? `\n    <lastmod>${e.lm.toISOString().split("T")[0]}</lastmod>` : "") +
        `\n    <changefreq>${e.cf}</changefreq>` +
        `\n    <priority>${e.p}</priority>\n` +
        `  </url>`,
    )
    .join("\n") +
  `\n</urlset>\n`;

fs.writeFileSync(path.join(outDir, "sitemap.xml"), sitemap, "utf8");

console.log(`[static-seo] robots.txt 已生成`);
console.log(`[static-seo] sitemap.xml 已生成（${entries.length} 条 URL）`);
