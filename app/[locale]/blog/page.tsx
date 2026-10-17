import { getAllPosts, getAllTags } from "@/lib/posts";
import { BlogList } from "@/components/blog-list";
import { PageHeader } from "@/components/page-header";
import { RouteWarmup } from "@/components/route-warmup";
import AmbientGalaxy from "@/components/ambient-galaxy";
import { formatDateShort } from "@/lib/utils";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pageAlternates } from "@/lib/seo";
import type { Locale } from "@/lib/i18n/config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const dict = getDictionary(locale as Locale);
  return {
    title: dict.blog.title,
    description: dict.blog.desc,
    alternates: pageAlternates(locale as Locale, "/blog"),
  };
}

export default async function BlogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = locale as Locale;
  const dict = getDictionary(loc);
  const posts = getAllPosts(loc);
  const tags = getAllTags(loc);
  const latestDate = posts.length > 0 ? posts[0].date : "";

  return (
    <>
      {/* 静默星尘氛围背景(§7 L1):fixed z-0,内容 relative z-10 在其上 */}
      <AmbientGalaxy level="L1" />
      <div className="relative z-10">
        <PageHeader
          label={dict.blog.label}
          title={dict.blog.title}
          description={dict.blog.desc}
          stats={[
            { label: dict.blog.stats.posts, value: String(posts.length) },
            { label: dict.blog.stats.tags, value: String(tags.length) },
            { label: dict.blog.stats.updated, value: formatDateShort(latestDate) },
          ]}
        />
        <div className="mx-auto max-w-6xl px-6 py-14 md:py-20">
          {/* 传完整有序列表：预热按「当前页 + 往后一页」自行取用，接入分页后只需补 currentPage */}
          <RouteWarmup urls={posts.map((post) => `/blog/${post.slug}`)} currentPage={0} />
          <BlogList posts={posts} tags={tags} />
        </div>
      </div>
    </>
  );
}
