"use client";

import { useState, type ReactElement, type ReactNode } from "react";
import { useParams } from "next/navigation";
import { Check, Copy } from "lucide-react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { locales, type Locale } from "@/lib/i18n/config";

/** 递归提取 React 节点中的纯文本（用于复制按钮） */
function extractText(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (typeof node === "object" && "props" in (node as ReactElement)) {
    const { props } = node as ReactElement<{ children?: ReactNode }>;
    return extractText(props.children);
  }
  return "";
}

/** 递归查找 shiki 注入的 data-language 属性 */
function extractLanguage(node: ReactNode): string {
  if (Array.isArray(node)) {
    for (const child of node) {
      const lang = extractLanguage(child);
      if (lang) return lang;
    }
    return "";
  }
  if (typeof node === "object" && node !== null && "props" in (node as ReactElement)) {
    const { props } = node as ReactElement<{
      "data-language"?: string;
      children?: ReactNode;
    }>;
    if (props["data-language"]) return props["data-language"];
    return extractLanguage(props.children);
  }
  return "";
}

/**
 * MDX 代码块：语言标签 + 一键复制
 * 通过 mdx-components 映射到 <pre> 元素
 */
export function CodeBlock({ children }: { children?: ReactNode }) {
  const [copied, setCopied] = useState(false);
  const params = useParams();
  const locale = (typeof params.locale === "string" && locales.includes(params.locale as Locale)
    ? params.locale
    : "zh") as Locale;
  const dict = getDictionary(locale).code;
  const code = extractText(children).replace(/\n$/, "");
  const language = extractLanguage(children) || "text";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // 降级方案：兼容非安全上下文下的剪贴板 API
      const textarea = document.createElement("textarea");
      textarea.value = code;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="code-block group/code">
      <div className="code-head">
        <span className="code-lang">{language}</span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? dict.copied : dict.copyAria}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-[11px] text-neutral-400 transition-colors hover:bg-white/5 hover:text-white"
        >
          {copied ? (
            <Check size={12} className="text-emerald-300" />
          ) : (
            <Copy size={12} />
          )}
          {copied ? dict.copied : dict.copy}
        </button>
      </div>
      {children}
    </div>
  );
}
