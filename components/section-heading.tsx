import Link from "next/link";
import { ArrowRight } from "lucide-react";

/** 区块标题：等宽编号 + 标题 + 描述 + 可选操作链接 */
export function SectionHeading({
  index,
  label,
  title,
  description,
  action,
}: {
  index: string;
  label: string;
  title: string;
  description?: string;
  action?: { label: string; href: string };
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <p className="mono-label text-brand">
          {index} / {label}
        </p>
        <h2 className="mt-2.5 text-2xl font-bold tracking-tight md:text-3xl">{title}</h2>
        {description && (
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-muted md:text-base">
            {description}
          </p>
        )}
      </div>
      {action && (
        <Link
          href={action.href}
          className="group inline-flex shrink-0 items-center gap-1.5 font-mono text-sm text-brand"
        >
          {action.label}
          <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}
