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
    <header className="relative overflow-hidden border-b border-line/40">
      <div className="relative mx-auto max-w-6xl px-6 pb-8 pt-16 md:pt-20">
        <p className="mono-label text-brand">{label}</p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted md:text-base">{description}</p>
        {stats && stats.length > 0 && (
          <dl className="mt-6 flex flex-wrap gap-x-10 gap-y-4">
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
