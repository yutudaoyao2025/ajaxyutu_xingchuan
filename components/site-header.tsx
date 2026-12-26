"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { site } from "@/data/site";
import { profile } from "@/data/profile";
import { GithubIcon } from "@/components/icons";
import { useTheme } from "@/components/theme-provider";
import { LanguageSwitcher } from "@/components/language-switcher";
import { cn } from "@/lib/utils";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { locales, pick, stripLocalePrefix, type Locale } from "@/lib/i18n/config";

export function SiteHeader() {
  const pathname = usePathname();
  const params = useParams();
  const locale = (typeof params.locale === "string" && locales.includes(params.locale as Locale)
    ? params.locale
    : "zh") as Locale;
  const dict = getDictionary(locale);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, toggle } = useTheme();

  /* 去掉语言前缀后的路径(导航高亮用) */
  const barePathname = stripLocalePrefix(pathname);

  /* 滚动后导航栏变为毛玻璃 */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* 路由变化时关闭移动端菜单 */
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  /* 菜单打开时锁定页面滚动 */
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  /* 主题联动派生样式（语义色，随暗/亮主题自动切换） */
  const brandText = "text-ink";
  const brandSub = "text-muted";
  const navLink = (active: boolean) =>
    active ? "font-medium text-brand" : "text-ink-soft hover:text-ink";
  const underline = "bg-brand";
  const iconBtn = "border-line text-muted hover:border-brand/40 hover:text-brand";
  const ctaBtn = "bg-brand text-paper hover:bg-brand-deep";
  const burger = "border-line text-ink";

  /* 主题切换按钮（颜色随导航当前文字色，暗首屏/亮内容都可见） */
  const themeButton = (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === "dark" ? dict.header.switchToLight : dict.header.switchToDark}
      title={theme === "dark" ? dict.header.switchToLight : dict.header.switchToDark}
      className={cn(
        "flex h-9 w-9 items-center justify-center rounded-lg border transition-colors",
        iconBtn,
      )}
    >
      {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
    </button>
  );

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "border-b border-line/60 bg-paper/55 backdrop-blur-xl"
          : "border-b border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        {/* Logo */}
        <Link href="/" className="group flex items-center gap-2.5" aria-label={`${site.name}，返回首页`}>
          <img
            src="/avatar.jpg"
            alt={site.name}
            width={32}
            height={32}
            className="h-8 w-8 rounded-[10px] object-cover shadow-sm transition-transform duration-300 group-hover:scale-105"
          />
          <span className="flex flex-col leading-none">
            <span className={cn("text-[15px] font-bold tracking-tight", brandText)}>{site.name}</span>
            <span className={cn("mt-0.5 font-mono text-[10px] tracking-[0.2em]", brandSub)}>
              {site.nameEn}.BLOG
            </span>
          </span>
        </Link>

        {/* 桌面端导航 */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="主导航">
          {site.nav.map((item) => {
            if (item.href === "/christmas/") {
              return (
                <a key={item.href} href="/christmas/index.html" className={cn("rounded-lg px-3.5 py-2 text-sm transition-colors", navLink(false))}>
                  {pick(locale, item.label)}
                </a>
              );
            }
            const active =
              item.href === "/" ? barePathname === "/" : barePathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-lg px-3.5 py-2 text-sm transition-colors",
                  navLink(active),
                )}
              >
                {pick(locale, item.label)}
                {active && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className={cn("absolute inset-x-3.5 -bottom-px h-0.5 rounded-full", underline)}
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* 桌面端右侧操作区 */}
        <div className="hidden items-center gap-2 md:flex">
          <LanguageSwitcher />
          {themeButton}
          <a
            href={profile.socials[0].href}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-lg border transition-colors",
              iconBtn,
            )}
          >
            <GithubIcon size={15} />
          </a>
          <Link
            href="/about"
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-sm font-medium transition-colors",
              ctaBtn,
            )}
          >
            {dict.header.contact}
            <ArrowUpRight size={14} />
          </Link>
        </div>

        {/* 移动端操作区：语言切换 + 主题切换 + 菜单 */}
        <div className="flex items-center gap-2 md:hidden">
          <LanguageSwitcher />
          {themeButton}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-lg border",
              burger,
            )}
            aria-label={dict.header.openMenu}
          >
            <Menu size={18} />
          </button>
        </div>
      </div>

      {/* 移动端全屏抽屉 */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-50 flex flex-col bg-paper md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="flex h-16 shrink-0 items-center justify-between px-6">
              <span className="flex items-center gap-2.5">
                <img src="/avatar.jpg" alt={site.name} width={32} height={32} className="h-8 w-8 rounded-[10px] object-cover" />
                <span className="text-[15px] font-bold tracking-tight">{site.name}</span>
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-line text-ink"
                aria-label={dict.header.closeMenu}
              >
                <X size={18} />
              </button>
            </div>
            <nav className="flex flex-1 flex-col justify-center px-6" aria-label="移动端导航">
              {site.nav.map((item, index) => {
                if (item.href === "/christmas/") {
                  return (
                    <a key={item.href} href="/christmas/index.html" onClick={() => setMenuOpen(false)} className="flex items-center justify-between border-b border-line py-6 text-3xl font-bold tracking-tight text-ink transition-colors hover:text-brand">
                      {pick(locale, item.label)}
                      <span className="font-mono text-xs text-muted">0{index + 1}</span>
                    </a>
                  );
                }
                const active =
                  item.href === "/" ? barePathname === "/" : barePathname.startsWith(item.href);
                return (
                  <motion.div
                    key={item.href}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.08 * index + 0.05, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center justify-between border-b border-line py-6 text-3xl font-bold tracking-tight transition-colors",
                        active ? "text-brand" : "text-ink",
                      )}
                    >
                      {pick(locale, item.label)}
                      <span className="font-mono text-xs text-muted">0{index + 1}</span>
                    </Link>
                  </motion.div>
                );
              })}
            </nav>
            <div className="shrink-0 px-6 pb-10 font-mono text-xs leading-relaxed text-muted">
              <p>{pick(locale, profile.location)}</p>
              <p className="mt-1">{profile.email}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
