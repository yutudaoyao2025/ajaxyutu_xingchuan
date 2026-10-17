/**
 * 技术栈卡片墙（v6.0 取代 skill-bars）
 * - 去掉熟练度自评：只按方向分组陈列技术栈（用户要求）
 * - 卡片透明：仅边框，透出全屏星尘背景
 * 文案已在调用方按 locale pick 好,这里只收纯字符串
 */
export function SkillCards({ groups }: { groups: { name: string; skills: string[] }[] }) {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {groups.map((group, groupIndex) => (
        <div key={group.name} className="card-transparent p-6">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-brand">0{groupIndex + 1}</span>
            <h3 className="text-base font-bold tracking-tight">{group.name}</h3>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {group.skills.map((skill) => (
              <span
                key={skill}
                className="rounded-lg border border-line px-3 py-1.5 font-mono text-xs text-ink-soft transition-colors hover:border-brand/40 hover:text-brand"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
