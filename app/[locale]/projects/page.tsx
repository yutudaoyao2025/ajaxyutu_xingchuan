import { projects } from "@/data/projects";
import { ProjectCard, ProjectsFooterNote } from "@/components/project-card";
import { PageHeader } from "@/components/page-header";
import AmbientGalaxy from "@/components/ambient-galaxy";
import { Reveal } from "@/components/reveal";
import { profile } from "@/data/profile";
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
    title: dict.projects.title,
    description: dict.projects.desc,
    alternates: pageAlternates(locale as Locale, "/projects"),
  };
}

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = locale as Locale;
  const dict = getDictionary(loc);

  // 「进行中」统计:期间文案含「进行中」或「维护中」均视为活跃项目
  const ongoing = projects.filter(
    (project) => project.period.includes("进行中") || project.period.includes("维护中"),
  ).length;

  return (
    <>
      {/* 静默星尘氛围背景(§7 L1):fixed z-0,内容 relative z-10 在其上 */}
      <AmbientGalaxy level="L1" />
      <div className="relative z-10">
        <PageHeader
          label={dict.projects.label}
          title={dict.projects.title}
          description={dict.projects.desc}
          stats={[
            { label: dict.projects.stats.projects, value: String(projects.length) },
            { label: dict.projects.stats.ongoing, value: String(ongoing) },
            { label: dict.projects.stats.mainTech, value: "TypeScript" },
          ]}
        />
        <section className="mx-auto max-w-6xl px-6 py-14 md:py-20">
          <div className="grid gap-6 lg:grid-cols-2">
            {projects.map((project, index) => (
              <Reveal key={project.slug} delay={index * 0.06} className="h-full">
                <ProjectCard project={project} />
              </Reveal>
            ))}
          </div>
          <ProjectsFooterNote href={profile.socials[0].href} />
        </section>
      </div>
    </>
  );
}
