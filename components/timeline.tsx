/** 纯字符串时间线项(调用方已按 locale pick 好双语字段) */
type PlainTimelineItem = { date: string; title: string; description: string; tag: string };

/** 垂直时间线：等宽日期 + 品牌色节点 */
export function Timeline({ items }: { items: PlainTimelineItem[] }) {
  return (
    <ol className="relative space-y-10 border-l border-line pl-8">
      {items.map((item) => (
        <li key={item.date} className="relative">
          {/* 节点圆圈：骑在左侧竖线上（与 border-l 重合），垂直居中于日期行 */}
          <span
            className="absolute -left-8 top-[5px] h-2.5 w-2.5 -translate-x-1/2 rounded-full border-2 border-brand bg-paper"
            aria-hidden
          />
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-sm font-medium text-brand">{item.date}</span>
            <span className="rounded-md bg-brand-ghost px-2 py-0.5 font-mono text-[10px] text-brand">
              {item.tag}
            </span>
          </div>
          <h3 className="mt-2 text-base font-bold tracking-tight">{item.title}</h3>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            {item.description}
          </p>
        </li>
      ))}
    </ol>
  );
}
