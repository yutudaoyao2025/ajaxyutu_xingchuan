import { Mail } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { SkillCards } from "@/components/skill-cards";
import { Timeline } from "@/components/timeline";
import { CtaBand } from "@/components/cta-band";
import { ButtonLink } from "@/components/ui/button";
import { GithubIcon } from "@/components/icons";
import AmbientGalaxy from "@/components/ambient-galaxy";
import { profile, quickFacts } from "@/data/profile";
import { readingList, skillGroups, timeline } from "@/data/growth";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pageAlternates } from "@/lib/seo";
import { pick, type Locale } from "@/lib/i18n/config";

const socialIcons = {
  github: GithubIcon,
  mail: Mail,
} as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = locale as Locale;
  const dict = getDictionary(loc);
  return {
    title: dict.about.title,
    description: pick(loc, profile.intro),
    alternates: pageAlternates(loc, "/about"),
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = locale as Locale;
  const dict = getDictionary(loc);

  const journeyItems = timeline.map((item) => ({
    date: item.date,
    title: pick(loc, item.title),
    description: pick(loc, item.description),
    tag: pick(loc, item.tag),
  }));
  const stackGroups = skillGroups.map((group) => ({
    name: pick(loc, group.name),
    skills: group.skills,
  }));

  return (
    <>
      {/* 静默星尘氛围背景(§7 L1):fixed z-0,内容 relative z-10 在其上 */}
      <AmbientGalaxy level="L1" />
      <div className="relative z-10">
        <PageHeader
          label={dict.about.label}
          title={dict.about.title}
          description={pick(loc, profile.intro)}
          stats={[
            { label: dict.about.stats.direction, value: dict.about.direction },
            { label: dict.about.stats.status, value: pick(loc, profile.status.label) },
            { label: dict.about.stats.location, value: pick(loc, profile.location) },
          ]}
        />

      {/* 个人介绍 + 档案侧栏 */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_0.7fr]">
          <div>
            <SectionHeading index="01" label="PROFILE" title={`${dict.about.profileGreeting} ${profile.name}`} />
            <div className="mt-8 space-y-5 text-base leading-relaxed text-ink-soft md:text-[17px]">
              {profile.bio.map((paragraph, index) => (
                <p key={index}>{pick(loc, paragraph)}</p>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-2">
              {profile.focus.map((item, index) => (
                <span
                  key={index}
                  className="rounded-lg border border-line bg-surface px-3 py-1.5 font-mono text-xs text-ink-soft"
                >
                  {pick(loc, item)}
                </span>
              ))}
            </div>

            <div className="mt-14">
              <SectionHeading index="02" label="READING" title={dict.about.reading} />
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {readingList.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-baseline gap-3 rounded-xl border border-line px-4 py-3 transition-colors hover:border-brand/40"
                  >
                    <span className="font-mono text-xs text-brand">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm text-ink-soft">{pick(loc, item.title)}</span>
                    <span className="ml-auto shrink-0 font-mono text-[11px] text-muted">
                      {pick(loc, item.author)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 侧栏：档案卡片（透明，透出星尘） */}
          <aside className="flex flex-col gap-6">
            <div className="card-transparent p-6">
              <div className="flex flex-col items-center gap-3 text-center">
                <img
                  src="/avatar.jpg"
                  alt={profile.name}
                  width={96}
                  height={96}
                  className="h-24 w-24 rounded-2xl object-cover ring-1 ring-line"
                />
                <div>
                  <p className="text-lg font-bold tracking-tight">{profile.name}</p>
                  <p className="mt-1 text-sm text-muted">{pick(loc, profile.role)}</p>
                  <p className="mt-1 font-mono text-xs text-brand">
                    {pick(loc, profile.lab)} · {pick(loc, profile.labRole)}
                  </p>
                </div>
              </div>
              <p className="mono-label mt-6 text-muted">{dict.about.archive}</p>
              <dl className="mt-5 space-y-4">
                {quickFacts.map((fact, index) => (
                  <div
                    key={index}
                    className="flex items-baseline justify-between gap-4 border-b border-line pb-3 last:border-b-0 last:pb-0"
                  >
                    <dt className="shrink-0 font-mono text-xs text-muted">{pick(loc, fact.label)}</dt>
                    <dd className="text-right text-sm font-medium">{pick(loc, fact.value)}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-6 flex gap-2">
                {profile.socials.map((social) => {
                  const Icon = socialIcons[social.icon];
                  const external = social.href.startsWith("http");
                  return (
                    <a
                      key={social.href}
                      href={social.href}
                      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                      aria-label={pick(loc, social.label)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-muted transition-colors hover:border-brand hover:text-brand"
                    >
                      <Icon size={15} />
                    </a>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* 技术栈（无熟练度，透明卡片分组陈列） */}
      <section className="mx-auto max-w-6xl px-6 pb-16 md:pb-24">
        <Reveal>
          <SectionHeading
            index="03"
            label="STACK"
            title={dict.about.stack}
            description={dict.about.stackDesc}
          />
        </Reveal>
        <div className="mt-10">
          <SkillCards groups={stackGroups} />
        </div>
      </section>

      {/* 成长时间线 */}
      <section className="mx-auto max-w-6xl px-6 pb-20 md:pb-28">
        <Reveal>
          <SectionHeading index="04" label="TIMELINE" title={dict.about.timeline} />
        </Reveal>
        <div className="mt-10">
          <Reveal>
            <Timeline items={journeyItems} />
          </Reveal>
        </div>
        <div className="mt-12 flex flex-wrap gap-3">
          <ButtonLink href={`mailto:${profile.email}`}>{dict.about.email}</ButtonLink>
          <ButtonLink href="/projects" variant="outline">
            {dict.about.viewProjects}
          </ButtonLink>
        </div>
      </section>

      <CtaBand />
      </div>
    </>
  );
}
