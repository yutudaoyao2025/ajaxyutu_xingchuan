import type { Metadata } from "next";
import { getAllPosts, getAllTags } from "@/lib/posts";
import { BlogList } from "@/components/blog-list";
import { PageHeader } from "@/components/page-header";
import AmbientGalaxy from "@/components/ambient-galaxy";
import { formatDateShort } from "@/lib/utils";

export const metadata: Metadata = {
  title: "博客",
  description: "学习笔记、工程实践与前端性能优化的思考记录。",
};

export default function BlogPage() {
  const posts = getAllPosts();
  const tags = getAllTags();
  const latestDate = posts.length > 0 ? posts[0].date : "";

  return (
    <>
      {/* 静默星尘氛围背景(§7 L1):fixed z-0,内容 relative z-10 在其上 */}
      <AmbientGalaxy level="L1" />
      <div className="relative z-10">
        <PageHeader
          label="BLOG / 全部文章"
          title="文章"
          description="记录学习路上的笔记与踩坑。不追求更新频率，只追求每一篇都真正想清楚。"
          stats={[
            { label: "文章", value: String(posts.length) },
            { label: "标签", value: String(tags.length) },
            { label: "最近更新", value: formatDateShort(latestDate) },
          ]}
        />
        <div className="mx-auto max-w-6xl px-6 py-14 md:py-20">
          <BlogList posts={posts} tags={tags} />
        </div>
      </div>
    </>
  );
}
