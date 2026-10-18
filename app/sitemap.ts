import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { getAllPosts } from "@/lib/posts";
import { locales } from "@/lib/i18n/config";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = site.url;
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of locales) {
    const prefix = `/${locale}`;
    entries.push(
      { url: `${base}${prefix}`, changeFrequency: "weekly", priority: 1 },
      { url: `${base}${prefix}/blog`, changeFrequency: "weekly", priority: 0.9 },
      { url: `${base}${prefix}/projects`, changeFrequency: "monthly", priority: 0.8 },
      { url: `${base}${prefix}/about`, changeFrequency: "monthly", priority: 0.7 },
    );
    for (const post of getAllPosts(locale)) {
      entries.push({
        url: `${base}${prefix}/blog/${post.slug}`,
        lastModified: new Date(post.date),
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  }

  return entries;
}
