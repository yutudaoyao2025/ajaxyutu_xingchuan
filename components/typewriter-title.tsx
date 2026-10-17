"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { locales, type Locale } from "@/lib/i18n/config";

/**
 * 打字机标题：逐字打出 → 停留 → 擦除 → 切换下一组文案，营造节奏感。
 * 尊重系统「减弱动效」偏好时直接展示完整首组文案，不做逐字动画。
 * 文案随语言切换(字典 typewriter)。
 */

type TypewriterPhase =
  | "titleTyping"
  | "subtitleTyping"
  | "holding"
  | "subtitleDeleting"
  | "titleDeleting";

export default function TypewriterTitle() {
  const params = useParams();
  const locale = (typeof params.locale === "string" && locales.includes(params.locale as Locale)
    ? params.locale
    : "zh") as Locale;
  const copy = getDictionary(locale).typewriter;

  const [copyIndex, setCopyIndex] = useState(0);
  const [titleText, setTitleText] = useState("");
  const [subtitleText, setSubtitleText] = useState("");
  const [phase, setPhase] = useState<TypewriterPhase>("titleTyping");
  const [reduced] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const current = copy[copyIndex];

  useEffect(() => {
    if (phase === "titleTyping") {
      if (titleText.length < current.title.length) {
        const timer = window.setTimeout(
          () => setTitleText(current.title.slice(0, titleText.length + 1)),
          150,
        );
        return () => window.clearTimeout(timer);
      }
      const timer = window.setTimeout(() => setPhase("subtitleTyping"), 900);
      return () => window.clearTimeout(timer);
    }

    if (phase === "subtitleTyping") {
      if (subtitleText.length < current.subtitle.length) {
        const timer = window.setTimeout(
          () => setSubtitleText(current.subtitle.slice(0, subtitleText.length + 1)),
          95,
        );
        return () => window.clearTimeout(timer);
      }
      const timer = window.setTimeout(() => setPhase("holding"), 3000);
      return () => window.clearTimeout(timer);
    }

    if (phase === "holding") {
      const timer = window.setTimeout(() => setPhase("subtitleDeleting"), 200);
      return () => window.clearTimeout(timer);
    }

    if (phase === "subtitleDeleting") {
      if (subtitleText.length > 0) {
        const timer = window.setTimeout(
          () => setSubtitleText(current.subtitle.slice(0, subtitleText.length - 1)),
          45,
        );
        return () => window.clearTimeout(timer);
      }
      const timer = window.setTimeout(() => setPhase("titleDeleting"), 220);
      return () => window.clearTimeout(timer);
    }

    /* titleDeleting */
    if (titleText.length > 0) {
      const timer = window.setTimeout(
        () => setTitleText(current.title.slice(0, titleText.length - 1)),
        70,
      );
      return () => window.clearTimeout(timer);
    }

    const timer = window.setTimeout(() => {
      setCopyIndex((currentIndex) => (currentIndex + 1) % copy.length);
      setPhase("titleTyping");
    }, 900);
    return () => window.clearTimeout(timer);
  }, [copy, current, phase, subtitleText, titleText]);

  /* 减弱动效：直接展示完整文案 */
  if (reduced) {
    return (
      <>
        <h1 className="home-title">{copy[0].title}</h1>
        <p className="home-subtitle">{copy[0].subtitle}</p>
      </>
    );
  }

  const titleCursorActive =
    (phase === "titleTyping" && titleText.length < current.title.length) ||
    (phase === "titleDeleting" && titleText.length > 0);
  const subtitleCursorActive =
    (phase === "subtitleTyping" && subtitleText.length < current.subtitle.length) ||
    (phase === "subtitleDeleting" && subtitleText.length > 0);

  return (
    <>
      <h1 className="home-title">
        {titleText}
        <span
          className={`typewriter-cursor${titleCursorActive ? "" : " typewriter-cursor--idle"}`}
          aria-hidden="true"
        >
          |
        </span>
      </h1>
      <p className="home-subtitle">
        {subtitleText}
        <span
          className={`typewriter-cursor${subtitleCursorActive ? "" : " typewriter-cursor--idle"}`}
          aria-hidden="true"
        >
          |
        </span>
      </p>
    </>
  );
}
