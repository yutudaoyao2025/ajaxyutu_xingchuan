import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[72vh] items-center justify-center overflow-hidden px-6">
      <div className="absolute inset-0 grid-texture" aria-hidden />
      <div className="relative text-center">
        <p className="mono-label text-brand">ERROR 404</p>
        <h1 className="mt-4 font-mono text-6xl font-bold tracking-tight md:text-8xl">404</h1>
        <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-muted">
          这个页面走丢了——也许它从来没被创建，也许已经被移动。
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/">返回首页</ButtonLink>
          <ButtonLink href="/blog" variant="outline">
            去读文章
          </ButtonLink>
        </div>
        <p className="mt-8 font-mono text-xs text-muted">
          <Link href="/sitemap.xml" className="hover:text-brand">
            或从站点地图找起
          </Link>
        </p>
      </div>
    </section>
  );
}
