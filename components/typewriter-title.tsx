"use client";

import { useEffect, useState } from "react";

/**
 * 打字机标题：逐字打出 → 停留 → 擦除 → 切换下一组文案，营造节奏感。
 * 尊重系统「减弱动效」偏好时直接展示完整首组文案，不做逐字动画。
 */

const COPY = [
  {
    title: "你好，我是 Ajax玉兔",
    subtitle: "记录学习与成长",
  },
  {
    title: "把成长写成文档",
    subtitle: "Web 前端工程化 · 性能优化 · 计算机基础",
  },
  {
    title: "Hello, I'm Ajax玉兔",
    subtitle: "Building in public · 江西水利电力大学",
  },
];

type TypewriterPhase =
  | "titleTyping"
  | "subtitleTyping"
  | "holding"
  | "subtitleDeleting"
  | "titleDeleting";

export default function TypewriterTitle() {
  const [copyIndex, setCopyIndex] = useState(0);
  const [titleText, setTitleText] = useState("");
  const [subtitleText, setSubtitleText] = useState("");
  const [phase, setPhase] = useState<TypewriterPhase>("titleTyping");
  const [reduced] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const copy = COPY[copyIndex];

  useEffect(() => {
    if (phase === "titleTyping") {
      if (titleText.length < copy.title.length) {
        const timer = window.setTimeout(
          () => setTitleText(copy.title.slice(0, titleText.length + 1)),
          150,
        );
        return () => window.clearTimeout(timer);
      }
      const timer = window.setTimeout(() => setPhase("subtitleTyping"), 900);
      return () => window.clearTimeout(timer);
    }

    if (phase === "subtitleTyping") {
      if (subtitleText.length < copy.subtitle.length) {
        const timer = window.setTimeout(
          () => setSubtitleText(copy.subtitle.slice(0, subtitleText.length + 1)),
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
          () => setSubtitleText(copy.subtitle.slice(0, subtitleText.length - 1)),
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
        () => setTitleText(copy.title.slice(0, titleText.length - 1)),
        70,
      );
      return () => window.clearTimeout(timer);
    }

    const timer = window.setTimeout(() => {
      setCopyIndex((current) => (current + 1) % COPY.length);
      setPhase("titleTyping");
    }, 900);
    return () => window.clearTimeout(timer);
  }, [copy, phase, subtitleText, titleText]);

  /* 减弱动效：直接展示完整文案 */
  if (reduced) {
    return (
      <>
        <h1 className="home-title">{COPY[0].title}</h1>
        <p className="home-subtitle">{COPY[0].subtitle}</p>
      </>
    );
  }

  const titleCursorActive =
    (phase === "titleTyping" && titleText.length < copy.title.length) ||
    (phase === "titleDeleting" && titleText.length > 0);
  const subtitleCursorActive =
    (phase === "subtitleTyping" && subtitleText.length < copy.subtitle.length) ||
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
