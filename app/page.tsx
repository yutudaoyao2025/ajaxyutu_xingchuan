import type { Metadata } from "next";
import { Hero } from "@/components/hero";
import { StatsStrip } from "@/components/stats-strip";
import { PostCard } from "@/components/post-card";
import { SectionHeading } from "@/components/section-heading";
import { TechMarquee } from "@/components/tech-marquee";
import { Timeline } from "@/components/timeline";
import { CtaBand } from "@/components/cta-band";
import { Reveal } from "@/components/reveal";
import AmbientGalaxy from "@/components/ambient-galaxy";
import { getFeaturedPosts } from "@/lib/posts";
import { timeline } from "@/data/growth";

export default function HomePage() {
  const featured = getFeaturedPosts();

  return (
    <>
      {/* 全屏氛围粒子背景：首页滚动全程都有运动 + 闪烁的星尘（文字下层） */}
      <AmbientGalaxy level="L1" />

      <div className="relative z-10">
        <Hero />

        <StatsStrip />

        {/* 精选文章 */}
        <section className="mx-auto max-w-6xl px-6 py-20 md:py-28">
          <Reveal>
            <SectionHeading
              index="01"
              label="FEATURED"
              title="精选文章"
              description="记录真正想清楚的问题——学习笔记、工程实践与性能优化。"
              action={{ label: "查看全部文章", href: "/blog" }}
            />
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((post, index) => (
              <Reveal key={post.slug} delay={index * 0.08} className="h-full">
                <PostCard post={post} />
              </Reveal>
            ))}
          </div>
        </section>

        <TechMarquee />

        {/* 成长时间线 */}
        <section className="mx-auto max-w-6xl px-6 py-20 md:py-28">
          <Reveal>
            <SectionHeading
              index="02"
              label="JOURNEY"
              title="成长时间线"
              description="从入学到实验室，再到确定方向——每一步都算数。"
              action={{ label: "了解更多", href: "/about" }}
            />
          </Reveal>
          <div className="mt-12">
            <Reveal>
              <Timeline items={timeline} />
            </Reveal>
          </div>
        </section>

        <CtaBand />
      </div>
    </>
  );
}
