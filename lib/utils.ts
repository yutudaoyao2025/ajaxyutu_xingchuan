import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** 合并 Tailwind 类名，后写的类覆盖冲突的前写的类 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const MONTHS = [
  "1 月", "2 月", "3 月", "4 月", "5 月", "6 月",
  "7 月", "8 月", "9 月", "10 月", "11 月", "12 月",
];

const MONTHS_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function parseDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m, d };
}

/**
 * 完整日期格式：zh=2026 年 10 月 5 日 / en=October 5, 2026
 * 手动拼接而非 toLocaleDateString，保证服务端/客户端渲染一致（无时区漂移）
 */
export function formatDate(iso: string, locale: "zh" | "en" = "zh") {
  if (!iso) return "";
  const { y, m, d } = parseDate(iso);
  if (!y || !m || !d) return iso;
  if (locale === "en") return `${MONTHS_EN[m - 1]} ${d}, ${y}`;
  return `${y} 年 ${MONTHS[m - 1]}${d} 日`;
}

/** 紧凑日期格式：2026.10.05（等宽字体展示） */
export function formatDateShort(iso: string) {
  if (!iso) return "";
  const { y, m, d } = parseDate(iso);
  if (!y || !m || !d) return iso;
  return `${y}.${String(m).padStart(2, "0")}.${String(d).padStart(2, "0")}`;
}
