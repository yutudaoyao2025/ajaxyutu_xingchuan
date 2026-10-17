"use client";

import { motion } from "framer-motion";
import { useParams } from "next/navigation";
import { ArrowRight, ChevronDown } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import GalaxySceneWrapper from "@/components/galaxy-scene-wrapper";
import TypewriterTitle from "@/components/typewriter-title";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { locales, type Locale } from "@/lib/i18n/config";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * 首屏：全屏 3D 交互场景「星川 · 知识星系」(three.js 命令式，跟随主题) + 打字机标题。
 * 极简构成：星系 + 打字标题 + 单一「开始阅读」入口；简介 / 焦点等信息移至「关于」页。
 * 支持拖拽旋转 / 滚轮缩放 / 点击进入沉浸模式(Esc 退出，沉浸时文字完全退场)。
 */
export function Hero() {
  const params = useParams();
  const locale = (typeof params.locale === "string" && locales.includes(params.locale as Locale)
    ? params.locale
    : "zh") as Locale;
  const dict = getDictionary(locale);

  return (
    <section className="home-hero">
      {/* WebGL 3D 场景（客户端延迟挂载，颜色随主题；点击进入沉浸模式） */}
      <GalaxySceneWrapper />

      {/* 文字对比增强：暗主题下的淡暗角 */}
      <div className="home-hero-vignette" aria-hidden />

      {/* 主体内容 */}
      <div className="home-hero-inner">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
        >
          <TypewriterTitle />
        </motion.div>

        <motion.div
          className="home-hero-actions"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.28, ease: EASE }}
        >
          <ButtonLink href="/blog" size="lg">
            {dict.hero.startReading}
            <ArrowRight size={16} />
          </ButtonLink>
        </motion.div>
      </div>

      {/* 滚动提示 */}
      <motion.div
        className="home-hero-scroll"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 0.6 }}
        aria-hidden
      >
        <span className="mono-label">{dict.hero.scroll}</span>
        <ChevronDown size={14} className="animate-bounce" />
      </motion.div>
    </section>
  );
}
