import type { ComponentType, ReactNode } from "react";
import { Callout } from "./callout";
import { CodeBlock } from "./code-block";

/** MDX 组件映射表的宽松 props 类型 */
type MdxComponentProps = { children?: ReactNode } & Record<string, unknown>;

/**
 * MDX 组件映射表
 * - pre：替换为带语言标签和复制按钮的代码块
 * - Callout：提示框组件
 * - table：包裹一层容器，窄屏可横向滚动
 */
export const mdxComponents: Record<string, ComponentType<MdxComponentProps>> = {
  pre: CodeBlock,
  // MDX 侧的 JSX 属性由内容作者保证，此处做一次兼容断言收敛映射表类型
  Callout: Callout as unknown as ComponentType<MdxComponentProps>,
  table: function Table({ children, ...rest }) {
    return (
      <div className="my-6 overflow-x-auto rounded-xl border border-line">
        <table {...rest}>{children}</table>
      </div>
    );
  },
};
