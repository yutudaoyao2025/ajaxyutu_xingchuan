"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import type { SkillGroup } from "@/data/growth";

const EASE = [0.22, 1, 0.36, 1] as const;

/** 单条技能进度条：进入视口后从 0 展开到目标宽度 */
function SkillBar({ name, level, delay }: { name: string; level: number; delay: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <div ref={ref}>
      <div className="flex items-center justify-between font-mono text-xs">
        <span className="text-ink-soft">{name}</span>
        <span className="text-muted">{level}%</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line">
        <motion.div
          className="h-full rounded-full bg-[linear-gradient(90deg,var(--color-brand-bright),var(--color-brand-deep))]"
          initial={{ width: 0 }}
          animate={inView ? { width: `${level}%` } : { width: 0 }}
          transition={{ duration: 1, delay, ease: EASE }}
        />
      </div>
    </div>
  );
}

/** 技能分组卡片墙 */
export function SkillBars({ groups }: { groups: SkillGroup[] }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {groups.map((group, groupIndex) => (
        <div key={group.name} className="card p-6">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-brand">0{groupIndex + 1}</span>
            <h3 className="text-base font-bold tracking-tight">{group.name}</h3>
          </div>
          <div className="mt-6 space-y-5">
            {group.skills.map((skill, skillIndex) => (
              <SkillBar
                key={skill.name}
                name={skill.name}
                level={skill.level}
                delay={skillIndex * 0.08}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
