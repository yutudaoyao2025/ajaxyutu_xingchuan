import type { ComponentPropsWithoutRef } from "react";
import Link from "next/link";

type SiteNavLinkProps = ComponentPropsWithoutRef<"a"> & { href: string };

/** 独立 HTML 页面由浏览器直接打开，避免 Next.js 按应用路由预取和跳转。 */
export function SiteNavLink({ href, ...props }: SiteNavLinkProps) {
  if (href.endsWith(".html")) return <a href={href} {...props} />;
  return <Link href={href} {...props} />;
}
