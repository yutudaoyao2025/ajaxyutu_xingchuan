import { Info, Lightbulb, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

type CalloutType = "note" | "tip" | "warn";

const calloutConfig: Record<
  CalloutType,
  { icon: typeof Info; label: string; className: string }
> = {
  note: { icon: Info, label: "NOTE", className: "callout-note" },
  tip: { icon: Lightbulb, label: "TIP", className: "callout-tip" },
  warn: { icon: TriangleAlert, label: "WARNING", className: "callout-warn" },
};

/** MDX 提示框组件：<Callout type="note|tip|warn" title="可选">内容</Callout> */
export function Callout({
  type = "note",
  title,
  children,
}: {
  type?: CalloutType;
  title?: string;
  children: ReactNode;
}) {
  const config = calloutConfig[type] ?? calloutConfig.note;
  const Icon = config.icon;

  return (
    <div className={`callout ${config.className}`}>
      <Icon size={18} className="mt-0.5 shrink-0" aria-hidden />
      <div className="min-w-0">
        <p className="font-mono text-[11px] font-medium tracking-wider opacity-70">
          {title ?? config.label}
        </p>
        <div className="mt-1 [&>p]:my-0">{children}</div>
      </div>
    </div>
  );
}
