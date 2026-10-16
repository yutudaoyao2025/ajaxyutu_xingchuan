import type { Metadata } from "next";
import { projects } from "@/data/projects";
import { ProjectCard, ProjectsFooterNote } from "@/components/project-card";
import { PageHeader } from "@/components/page-header";
import AmbientGalaxy from "@/components/ambient-galaxy";
import { Reveal } from "@/components/reveal";
import { profile } from "@/data/profile";

export const metadata: Metadata = {
  title: "项目",
  description: "从实验室真实项目到独立练习作品——每一个项目都回答一个问题：我想用它解决什么。",
};

export default function ProjectsPage() {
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
          label="PROJECTS / 作品"
          title="项目"
          description="每一个项目都回答一个问题：我想用它解决什么。从实验室的真实需求，到一个人的练习场。"
          stats={[
            { label: "项目", value: String(projects.length) },
            { label: "进行中", value: String(ongoing) },
            { label: "主力技术", value: "TypeScript" },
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
