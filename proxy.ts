import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, locales, pathnameHasLocale, type Locale } from "./lib/i18n/config";

const LOCALE_COOKIE = "NEXT_LOCALE";

/** 按 Accept-Language 头部协商首选语言 */
function negotiate(header: string | null): Locale {
  if (!header) return defaultLocale;
  const preferred = header
    .split(",")
    .map((part) => part.split(";")[0]?.trim().slice(0, 2).toLowerCase())
    .filter(Boolean);
  for (const tag of preferred) {
    const hit = locales.find((l) => l === tag);
    if (hit) return hit;
  }
  return defaultLocale;
}

/** Next 16 语言协商代理(middleware 的继任约定,文件级 i18n 重定向) */
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 已带语言前缀:放行(静态资源由 matcher 排除,这里双保险)
  if (pathnameHasLocale(pathname)) return NextResponse.next();

  // 用户手动选择过(cookie)优先,否则按浏览器语言
  const cookie = req.cookies.get(LOCALE_COOKIE)?.value;
  const locale: Locale =
    cookie && (locales as readonly string[]).includes(cookie)
      ? (cookie as Locale)
      : negotiate(req.headers.get("accept-language"));

  const url = req.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  /**
   * 只对「页面路由」做语言协商：
   * - api / _next：框架内部
   * - 带扩展名的路径（*.jpg / *.svg / *.xml / *.txt / *.ico …）：public 静态资源，
   *   必须放行，否则 /avatar.jpg 会被重定向到 /zh/avatar.jpg 而 404（第一轮审查发现）
   */
  matcher: [
    "/((?!api|_next/|.*\\.[a-zA-Z0-9]+$).*)",
  ],
};
