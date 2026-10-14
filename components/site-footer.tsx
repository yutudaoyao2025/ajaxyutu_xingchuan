"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUp, Mail, Video } from "lucide-react";
import { site } from "@/data/site";
import { profile } from "@/data/profile";
import { GithubIcon } from "@/components/icons";

const socialIcons = {
  github: GithubIcon,
  mail: Mail,
  video: Video,
} as const;

export function SiteFooter() {
  const year = new Date().getFullYear();
  const pathname = usePathname();
  const showNav = pathname === "/about"; // 仅关于页保留页脚导航栏

  return (
    <footer className="relative z-10 border-t border-line/40 bg-transparent">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className={`grid gap-10 ${showNav ? "md:grid-cols-[1.5fr_1fr_1fr]" : "md:grid-cols-[1.5fr_1fr]"}`}>
          {/* 品牌区 */}
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <img src="/avatar.jpg" alt={site.name} width={32} height={32} className="h-8 w-8 rounded-[10px] object-cover" />
              <span className="flex flex-col leading-none">
                <span className="text-[15px] font-bold tracking-tight">{site.name}</span>
                <span className="mt-0.5 font-mono text-[10px] tracking-[0.2em] text-muted">
                  {site.nameEn}.BLOG
                </span>
              </span>
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted">
              {profile.tagline}
              <br />
              这里记录一个计算机专业学生的成长轨迹。
            </p>
            <p className="mt-4 font-mono text-xs text-muted">{profile.location}</p>
          </div>

          {/* 导航（仅关于页保留） */}
          {showNav && (
            <nav aria-label="页脚导航">
              <p className="mono-label text-muted">导航</p>
              <ul className="mt-5 space-y-3 text-sm">
                {site.nav.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-ink-soft transition-colors hover:text-brand"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {/* 联系方式 */}
          <div>
            <p className="mono-label text-muted">联系</p>
            <ul className="mt-5 space-y-3 text-sm">
              {profile.socials.map((social) => {
                const Icon = socialIcons[social.icon];
                const external = social.href.startsWith("http");
                return (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                      className="group inline-flex items-center gap-2.5 text-ink-soft transition-colors hover:text-brand"
                    >
                      <Icon size={14} className="text-muted transition-colors group-hover:text-brand" />
                      {social.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* 底栏 */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-line pt-6 sm:flex-row">
          <p className="font-mono text-xs text-muted">
            © {year} {profile.name} · {site.name} · 使用 Next.js 16 构建
          </p>
          <a
            href="#main"
            className="group inline-flex items-center gap-1.5 font-mono text-xs text-muted transition-colors hover:text-brand"
          >
            回到顶部
            <ArrowUp size={12} className="transition-transform group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
