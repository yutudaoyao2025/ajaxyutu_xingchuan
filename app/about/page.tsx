import type { Metadata } from "next";
import { Mail, Video } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { SkillBars } from "@/components/skill-bars";
import { SkillsCube } from "@/components/skills-cube";
import { Timeline } from "@/components/timeline";
import { CtaBand } from "@/components/cta-band";
import { ButtonLink } from "@/components/ui/button";
import { GithubIcon } from "@/components/icons";
import AmbientGalaxy from "@/components/ambient-galaxy";
import { profile, quickFacts } from "@/data/profile";
import { nowList, skillGroups, timeline } from "@/data/growth";

export const metadata: Metadata = {
  title: "关于",
  description: profile.intro,
};

const socialIcons = {
  github: GithubIcon,
  mail: Mail,
  video: Video,
} as const;

export default function AboutPage() {
  return (
    <>
      {/* 静默星尘氛围背景(§7 L1):fixed z-0,内容 relative z-10 在其上 */}
      <AmbientGalaxy level="L1" />
      <div className="relative z-10">
        <PageHeader
          label="ABOUT / 关于"
          title="关于我"
          description={profile.intro}
          stats={[
            { label: "方向", value: "前端工程化" },
            { label: "状态", value: profile.status.label },
            { label: "坐标", value: profile.location },
          ]}
        />

      {/* 个人介绍 + 档案侧栏 */}
      <section className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_0.7fr]">
          <div>
            <SectionHeading index="01" label="PROFILE" title={`你好，我是 ${profile.name}`} />
            <div className="mt-8 space-y-5 text-base leading-relaxed text-ink-soft md:text-[17px]">
              {profile.bio.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-2">
              {profile.focus.map((item) => (
                <span
                  key={item}
                  className="rounded-lg border border-line bg-surface px-3 py-1.5 font-mono text-xs text-ink-soft"
                >
                  {item}
                </span>
              ))}
            </div>

            <div className="mt-14">
              <SectionHeading index="02" label="NOW" title="最近在做" />
              <ul className="mt-6 space-y-3">
                {nowList.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-sm leading-relaxed text-ink-soft"
                  >
                    <span
                      className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-sm bg-brand"
                      aria-hidden
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 侧栏：档案卡片 + 3D 立方体 */}
          <aside className="flex flex-col gap-6">
            <div className="card p-6">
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
                  <p className="mt-1 text-sm text-muted">{profile.role}</p>
                  <p className="mt-1 font-mono text-xs text-brand">
                    {profile.lab} · {profile.labRole}
                  </p>
                </div>
              </div>
              <p className="mono-label mt-6 text-muted">档案 / PROFILE</p>
              <dl className="mt-5 space-y-4">
                {quickFacts.map((fact) => (
                  <div
                    key={fact.label}
                    className="flex items-baseline justify-between gap-4 border-b border-line pb-3 last:border-b-0 last:pb-0"
                  >
                    <dt className="shrink-0 font-mono text-xs text-muted">{fact.label}</dt>
                    <dd className="text-right text-sm font-medium">{fact.value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-6 flex gap-2">
                {profile.socials.map((social) => {
                  const Icon = socialIcons[social.icon];
                  const external = social.href.startsWith("http");
                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                      aria-label={social.label}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-muted transition-colors hover:border-brand hover:text-brand"
                    >
                      <Icon size={15} />
                    </a>
                  );
                })}
              </div>
            </div>

            <div className="card flex flex-col items-center gap-6 p-6">
              <p className="mono-label self-start text-muted">技术栈 / STACK</p>
              <SkillsCube />
            </div>
          </aside>
        </div>
      </section>

      {/* 技能熟练度 */}
      <section className="mx-auto max-w-6xl px-6 pb-16 md:pb-24">
        <Reveal>
          <SectionHeading
            index="03"
            label="SKILLS"
            title="技能与熟练度"
            description="诚实标注熟练度——会用什么、学到了什么程度，一目了然。百分比是自评，只对自己负责。"
          />
        </Reveal>
        <div className="mt-10">
          <SkillBars groups={skillGroups} />
        </div>
      </section>

      {/* 成长时间线 */}
      <section className="mx-auto max-w-6xl px-6 pb-20 md:pb-28">
        <Reveal>
          <SectionHeading index="04" label="TIMELINE" title="成长时间线" />
        </Reveal>
        <div className="mt-10">
          <Reveal>
            <Timeline items={timeline} />
          </Reveal>
        </div>
        <div className="mt-12 flex flex-wrap gap-3">
          <ButtonLink href={`mailto:${profile.email}`}>给我发邮件</ButtonLink>
          <ButtonLink href="/projects" variant="outline">
            先看看项目
          </ButtonLink>
        </div>
      </section>

      <CtaBand />
      </div>
    </>
  );
}
