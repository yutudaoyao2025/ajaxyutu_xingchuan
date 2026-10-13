/** 内页通用页头：等宽标签 + 大标题 + 描述 + 数据统计 */
export function PageHeader({
  label,
  title,
  description,
  stats,
}: {
  label: string;
  title: string;
  description: string;
  stats?: { label: string; value: string }[];
}) {
  return (
    <header className="relative overflow-hidden border-b border-line bg-surface">
      <div className="absolute inset-0 grid-texture" aria-hidden />
      <div className="relative mx-auto max-w-6xl px-6 pb-14 pt-32 md:pt-40">
        <p className="mono-label text-brand">{label}</p>
        <h1 className="mt-3.5 text-4xl font-bold tracking-tight md:text-5xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted">{description}</p>
        {stats && stats.length > 0 && (
          <dl className="mt-9 flex flex-wrap gap-x-12 gap-y-5">
            {stats.map((item) => (
              <div key={item.label}>
                <dt className="font-mono text-xs text-muted">{item.label}</dt>
                <dd className="mt-1.5 font-mono text-xl font-bold tracking-tight">{item.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </header>
  );
}
