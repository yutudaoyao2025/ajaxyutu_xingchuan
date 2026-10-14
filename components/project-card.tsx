"use client";

import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, Globe } from "lucide-react";
import type { Project } from "@/data/projects";
import { GithubIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

/** 项目卡片：鼠标跟随的 3D 倾斜悬浮效果 */
export function ProjectCard({ project }: { project: Project }) {
  const ref = useRef<HTMLElement>(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const springConfig = { stiffness: 150, damping: 18 };
  const rotateX = useSpring(useTransform(mouseY, [0, 1], [6, -6]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [0, 1], [-7, 7]), springConfig);

  const handleMouseMove = (event: React.MouseEvent<HTMLElement>) => {
    const element = ref.current;
    if (!element) return;
    const rect = element.getBoundingClientRect();
    mouseX.set((event.clientX - rect.left) / rect.width);
    mouseY.set((event.clientY - rect.top) / rect.height);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <motion.article
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className={cn(
        "card group h-full overflow-hidden bg-transparent transition-shadow duration-300 hover:shadow-[0_24px_50px_-24px_rgba(0,0,0,0.35)]",
        project.featured && "ring-1 ring-brand/15",
      )}
    >
      {/* 渐变封面 */}
      <div
        className="relative flex h-40 flex-col justify-end overflow-hidden p-5"
        style={{ background: project.gradient }}
      >
        <div className="absolute inset-0 hero-grid opacity-50" aria-hidden />
        {project.featured && (
          <span className="absolute right-4 top-4 rounded-md bg-white/15 px-2 py-0.5 font-mono text-[10px] text-white backdrop-blur-sm">
            FEATURED
          </span>
        )}
        <span className="relative font-mono text-[11px] text-white/60">{project.period}</span>
        <h2 className="relative mt-1 text-2xl font-bold tracking-tight text-white">
          {project.name}
        </h2>
      </div>

      {/* 卡片内容 */}
      <div className="flex flex-col gap-4 p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-xs text-brand">{project.role}</span>
          <div className="flex shrink-0 gap-1.5">
            {project.links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                aria-label={`${project.name} 的 ${link.label}`}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-line text-muted transition-colors hover:border-brand/40 hover:text-brand"
              >
                {link.icon === "github" ? <GithubIcon size={14} /> : <Globe size={14} />}
              </a>
            ))}
          </div>
        </div>

        <p className="text-sm leading-relaxed text-ink-soft">{project.summary}</p>

        <ul className="space-y-2">
          {project.highlights.map((highlight) => (
            <li key={highlight} className="flex gap-2.5 text-sm leading-relaxed text-muted">
              <span className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-sm bg-brand" aria-hidden />
              {highlight}
            </li>
          ))}
        </ul>

        {/* 数据指标 */}
        <dl className="grid grid-cols-3 gap-3 rounded-xl border border-line/60 bg-transparent p-4">
          {project.metrics.map((metric) => (
            <div key={metric.label}>
              <dd className="font-mono text-lg font-bold text-brand">{metric.value}</dd>
              <dt className="mt-0.5 font-mono text-[10px] text-muted">{metric.label}</dt>
            </div>
          ))}
        </dl>

        {/* 技术栈 */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {project.tech.map((tech) => (
            <span
              key={tech}
              className="rounded-md border border-line px-2 py-0.5 font-mono text-[10px] text-ink-soft"
            >
              {tech}
            </span>
          ))}
        </div>
      </div>
    </motion.article>
  );
}

/** 项目页底部引导 */
export function ProjectsFooterNote({ href }: { href: string }) {
  return (
    <p className="mt-12 text-center font-mono text-xs text-muted">
      更多实验性作品见{" "}
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 text-brand hover:underline"
      >
        GitHub
        <ArrowUpRight size={11} />
      </a>
    </p>
  );
}
