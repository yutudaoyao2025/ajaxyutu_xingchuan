"use client";

import { motion } from "framer-motion";
import { ArrowRight, ChevronDown } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import GalaxySceneWrapper from "@/components/galaxy-scene-wrapper";
import TypewriterTitle from "@/components/typewriter-title";
import { profile } from "@/data/profile";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * 首屏:全屏 3D 交互场景「墨宇 · 知识星系」(three.js 命令式,跟随主题)+ 打字机标题。
 * 3D 场景颜色随暗/亮主题切换(见 lib/galaxy/scene.ts setTheme),是真正的双主题签名首屏。
 * 支持拖拽旋转 / 滚轮缩放 / 点击进入沉浸模式(Esc 退出)。
 */
export function Hero() {
  return (
    <section className="home-hero">
      {/* WebGL 3D 场景(客户端延迟挂载,颜色随主题;点击进入沉浸模式) */}
      <GalaxySceneWrapper />

      {/* 文字对比增强：暗主题下的淡暗角 */}
      <div className="home-hero-vignette" aria-hidden />

      {/* 主体内容 */}
      <div className="home-hero-inner">
        <motion.p
          className="mono-label home-hero-badge"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-brand animate-blink" />
          PERSONAL BLOG · 个人博客
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
        >
          <TypewriterTitle />
        </motion.div>

        <motion.p
          className="home-hero-lead"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2, ease: EASE }}
        >
          我是 {profile.name}，{profile.school}
          {profile.role}，{profile.lab}成员。
          这里记录我的学习笔记、工程实践与前端性能优化的思考。
        </motion.p>

        <motion.div
          className="home-hero-actions"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.28, ease: EASE }}
        >
          <ButtonLink href="/blog" size="lg">
            开始阅读
            <ArrowRight size={16} />
          </ButtonLink>
          <ButtonLink
            href="/about"
            size="lg"
            variant="outline"
            className="border-line-strong text-ink hover:border-ink hover:bg-brand-ghost"
          >
            关于我
          </ButtonLink>
        </motion.div>

        <motion.ul
          className="home-hero-focus"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.36 }}
        >
          {profile.focus.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </motion.ul>
      </div>

      {/* 滚动提示 */}
      <motion.div
        className="home-hero-scroll"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 0.6 }}
        aria-hidden
      >
        <span className="mono-label">SCROLL</span>
        <ChevronDown size={14} className="animate-bounce" />
      </motion.div>

      {/* 底部渐变：3D 场景淡出到内容区底色 */}
      <div className="home-hero-fadeout" aria-hidden />
    </section>
  );
}
