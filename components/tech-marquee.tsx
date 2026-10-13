const techStack = [
  "Next.js 16",
  "React 19",
  "TypeScript",
  "Tailwind CSS v4",
  "MDX",
  "Framer Motion",
  "Node.js",
  "MySQL 8",
  "Spring Boot",
  "Git",
  "Vite",
  "Figma",
  "高德地图 API",
  "UniApp",
  "Pinia",
];

/**
 * 技术栈无限滚动跑马灯（纯 CSS 动画，无 JS 运行时开销）
 * 两组相同内容首尾相接，translateX(-50%) 实现无缝循环
 */
export function TechMarquee() {
  return (
    <section
      className="overflow-hidden border-y border-line bg-surface py-6 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
      aria-label="技术栈"
    >
      <div className="flex w-max animate-marquee">
        {[0, 1].map((groupIndex) => (
          <div
            key={groupIndex}
            className="flex shrink-0 items-center gap-10 pr-10"
            aria-hidden={groupIndex === 1}
          >
            {techStack.map((tech) => (
              <span key={tech} className="flex items-center gap-10">
                <span className="whitespace-nowrap font-mono text-sm text-muted transition-colors hover:text-brand">
                  {tech}
                </span>
                <span className="h-1 w-1 shrink-0 rounded-full bg-line-strong" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
