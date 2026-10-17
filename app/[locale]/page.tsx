import { Hero } from "@/components/hero";
import { StatsStrip } from "@/components/stats-strip";
import { PostCard } from "@/components/post-card";
import { SectionHeading } from "@/components/section-heading";
import { TechMarquee } from "@/components/tech-marquee";
import { Timeline } from "@/components/timeline";
import { CtaBand } from "@/components/cta-band";
import { Reveal } from "@/components/reveal";
import { RouteWarmup } from "@/components/route-warmup";
import AmbientGalaxy from "@/components/ambient-galaxy";
import { getFeaturedPosts } from "@/lib/posts";
import { timeline } from "@/data/growth";
import { site } from "@/data/site";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pageAlternates } from "@/lib/seo";
import { pick, type Locale } from "@/lib/i18n/config";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = locale as Locale;
  return {
    description: pick(loc, site.description),
    alternates: pageAlternates(loc),
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = locale as Locale;
  const dict = getDictionary(loc);
  const featured = getFeaturedPosts(3, loc);
  const journeyItems = timeline.map((item) => ({
    date: item.date,
    title: pick(loc, item.title),
    description: pick(loc, item.description),
    tag: pick(loc, item.tag),
  }));

  return (
    <>
      {/* 全屏氛围粒子背景：首页滚动全程都有运动 + 闪烁的星尘（文字下层） */}
      <AmbientGalaxy level="L1" />

      <div className="relative z-10">
        <RouteWarmup urls={featured.map((post) => `/blog/${post.slug}`)} />
        <Hero />

        <StatsStrip />

        {/* 精选文章 */}
        <section className="mx-auto max-w-6xl px-6 py-20 md:py-28">
          <Reveal>
            <SectionHeading
              index="01"
              label={dict.home.featuredLabel}
              title={dict.home.featured}
              description={dict.home.featuredDesc}
              action={{ label: dict.home.viewAll, href: "/blog" }}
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
              label={dict.home.journeyLabel}
              title={dict.home.journey}
              description={dict.home.journeyDesc}
              action={{ label: dict.home.learnMore, href: "/about" }}
            />
          </Reveal>
          <div className="mt-12">
            <Reveal>
              <Timeline items={journeyItems} />
            </Reveal>
          </div>
        </section>

        <CtaBand />
      </div>
    </>
  );
}
