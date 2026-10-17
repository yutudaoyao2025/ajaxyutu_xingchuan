import type { Metadata, Viewport } from "next";
import { Noto_Sans_SC, JetBrains_Mono, Noto_Serif_SC } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import ThemeProvider from "@/components/theme-provider";
import { site } from "@/data/site";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { htmlLang, locales, type Locale } from "@/lib/i18n/config";
import { pick } from "@/lib/i18n/config";
import "../globals.css";

/* 字体：Noto Sans SC（中文正文）+ JetBrains Mono（数字 / 等宽） */
const notoSansSC = Noto_Sans_SC({
  subsets: ["latin"],
  variable: "--font-noto-sans-sc",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

/* 标题展示字体：思源宋体，比黑体更有韵味、不板正 */
const notoSerifSC = Noto_Serif_SC({
  subsets: ["latin"],
  variable: "--font-noto-serif-sc",
  display: "swap",
});

/* 首屏前设置主题，避免暗/亮切换闪烁 */
const themeInitScript = `(function(){try{var t=localStorage.getItem('moji-theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';}document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`;

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale as Locale);
  const description = pick(locale as Locale, site.description);
  const ogLocale = locale === "zh" ? "zh_CN" : "en_US";
  return {
    metadataBase: new URL(site.url),
    title: {
      default: `${site.name} · ${site.space}`,
      template: `%s · ${site.name}`,
    },
    description,
    keywords: [...site.keywords],
    authors: [{ name: site.author, url: site.url }],
    creator: site.author,
    openGraph: {
      type: "website",
      locale: ogLocale,
      url: site.url,
      siteName: site.name,
      title: `${site.name} · ${site.space}`,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: `${site.name} · ${site.space}`,
      description,
    },
    robots: { index: true, follow: true },
    // alternates 由各页面按自身路径生成(见 lib/seo.ts)，
    // 这里不设 canonical：语言根的 canonical 会让内页全部指向 /zh 造成重复内容
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  const dict = getDictionary(locale as Locale);

  return (
    <html
      lang={htmlLang[locale as Locale]}
      data-theme="dark"
      /* Next 路由过渡需要：显式声明 smooth，框架才能在切页时临时禁用平滑滚动 */
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${notoSansSC.variable} ${jetbrainsMono.variable} ${notoSerifSC.variable}`}
    >
      <head>
        {/*
          主题初始化脚本：必须在首屏绘制前设置 data-theme，否则暗/亮切换闪烁。
          仅服务端渲染——SSR 产物里它是 head 内的同步内联脚本（首帧前执行，无闪烁）；
          若客户端也渲染该标签，React 19 会抛「Encountered a script tag while rendering
          React component」。注意 next/script(strategy=beforeInteractive) 并不解决这一点：
          它把脚本注入到 body，实测主题要到第 3 帧才生效，反而引入了闪烁。
        */}
        {typeof window === "undefined" && (
          <script id="theme-init" dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        )}
      </head>
      <body className="flex min-h-screen flex-col">
        <ThemeProvider>
          <a href="#main" className="skip-link">
            {dict.common.skipToContent}
          </a>
          <SiteHeader />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter locale={locale as Locale} />
        </ThemeProvider>
      </body>
    </html>
  );
}
