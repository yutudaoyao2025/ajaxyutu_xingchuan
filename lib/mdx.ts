import type { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";

/**
 * MDX 编译选项
 * - remark-gfm：**表格 / 删除线 / 任务列表 / 自动链接** 的解析器（GitHub Flavored Markdown 扩展）。
 *   CommonMark 核心不含表格，缺这个插件时 `| a | b |` 会被当成普通段落原样输出管道符
 * - rehype-slug：为标题生成锚点 id（与 lib/posts.ts 的 slug 算法一致）
 * - rehype-pretty-code：基于 shiki 的代码高亮
 *   - theme 使用 github-dark，keepBackground: false 让代码块背景由我们自己的 CSS 控制
 *   - defaultLang 兜底未声明语言的代码块
 *
 * 类型说明：options 类型从 MDXRemote 组件本身派生（version-proof），
 * 同时借助上下文类型把 [plugin, options] 推断为元组而非联合数组。
 */
type MdxOptions = NonNullable<Parameters<typeof MDXRemote>[0]["options"]>;

export const mdxOptions: MdxOptions = {
  mdxOptions: {
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      rehypeSlug,
      [
        rehypePrettyCode,
        {
          theme: "github-dark",
          keepBackground: false,
          defaultLang: "plaintext",
        },
      ],
    ],
  },
};
