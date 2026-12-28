import Link from "next/link";
import { ArrowUp, Mail } from "lucide-react";
import { site } from "@/data/site";
import { profile } from "@/data/profile";
import { GithubIcon } from "@/components/icons";
import { SiteNavLink } from "@/components/site-nav-link";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pick, type Locale } from "@/lib/i18n/config";

const socialIcons = {
  github: GithubIcon,
  mail: Mail,
} as const;

/** 服务端组件:locale 由 layout 通过 props 传入(避免 useParams) */
export function SiteFooter({ locale }: { locale: Locale }) {
  const year = new Date().getFullYear();
  const dict = getDictionary(locale);

  return (
    <footer className="relative z-10 border-t border-line/40 bg-transparent">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
          {/* 品牌区 */}
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <img
                src="/avatar.jpg"
                alt={site.name}
                width={32}
                height={32}
                className="h-8 w-8 rounded-[10px] object-cover"
              />
              <span className="flex flex-col leading-none">
                <span className="text-[15px] font-bold tracking-tight">{site.name}</span>
                <span className="mt-0.5 font-mono text-[10px] tracking-[0.2em] text-muted">
                  {site.nameEn}.BLOG
                </span>
              </span>
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted">
              {pick(locale, profile.tagline)}
              <br />
              {dict.footer.note}
            </p>
            <p className="mt-4 font-mono text-xs text-muted">{pick(locale, profile.location)}</p>
          </div>

          {/* 导航 */}
          <nav aria-label={dict.footer.nav}>
            <p className="mono-label text-muted">{dict.footer.nav}</p>
            <ul className="mt-5 space-y-3 text-sm">
              {site.nav.map((item) => (
                <li key={item.href}>
                  <SiteNavLink
                    href={item.href}
                    className="text-ink-soft transition-colors hover:text-brand"
                  >
                    {pick(locale, item.label)}
                  </SiteNavLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* 联系方式 */}
          <div>
            <p className="mono-label text-muted">{dict.footer.contact}</p>
            <ul className="mt-5 space-y-3 text-sm">
              {profile.socials.map((social) => {
                const Icon = socialIcons[social.icon];
                const external = social.href.startsWith("http");
                return (
                  <li key={social.href}>
                    <a
                      href={social.href}
                      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                      className="group inline-flex items-center gap-2.5 text-ink-soft transition-colors hover:text-brand"
                    >
                      <Icon size={14} className="text-muted transition-colors group-hover:text-brand" />
                      {pick(locale, social.label)}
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
            © {year} {profile.name} · {site.name} · {site.space} · {dict.footer.builtWith}
          </p>
          <a
            href="#main"
            className="group inline-flex items-center gap-1 font-mono text-xs text-muted transition-colors hover:text-brand"
          >
            {dict.common.backToTop}
            <ArrowUp size={12} className="transition-transform group-hover:-translate-y-0.5" />
          </a>
        </div>

        <div className="mt-6 flex flex-col items-center justify-center gap-3 border-t border-line pt-5 text-center text-xs text-muted sm:flex-row sm:gap-5">
          <a
            href="https://beian.miit.gov.cn/"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-brand"
          >
            赣ICP备2026027950号-1
          </a>
          <a
            href="https://beian.mps.gov.cn/#/query/webSearch?code=36010902001451"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 transition-colors hover:text-brand"
          >
            <img src="/national-emblem.png" alt="" width={20} height={20} />
            赣公网安备36010902001451号
          </a>
        </div>
      </div>
    </footer>
  );
}
