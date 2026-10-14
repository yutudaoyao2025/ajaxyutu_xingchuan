import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { profile } from "@/data/profile";

/**
 * 页尾 CTA 横幅：近黑底 + 白字 + 顶部一抹点缀蓝线。
 * 黑白为主、小面积点缀（不做大块渐变），底色固定故亮/暗主题都成立。
 */
export function CtaBand() {
  return (
    <section className="mx-auto max-w-6xl px-6 pb-24 md:pb-32">
      <div className="relative overflow-hidden rounded-[24px] border border-white/10 bg-[#0f0f0f] px-8 py-14 text-center md:px-16 md:py-20">
        {/* 顶部一抹点缀蓝线（小面积，非大块） */}
        <div
          className="absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#3b82f6] to-transparent"
          aria-hidden
        />
        <div className="relative">
          <p className="mono-label text-white/50">GET IN TOUCH</p>
          <h2 className="mx-auto mt-4 max-w-2xl text-2xl font-bold leading-snug tracking-tight text-white md:text-4xl">
            如果你也在认真写代码，我们应该聊一聊。
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-white/60">
            无论是技术问题、项目合作，还是想交流学习心得，都欢迎给我发邮件。
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <ButtonLink
              href={`mailto:${profile.email}`}
              size="lg"
              className="bg-white text-[#0f0f0f] hover:bg-white/90"
            >
              发送邮件
              <ArrowRight size={16} />
            </ButtonLink>
            <ButtonLink
              href="/projects"
              size="lg"
              variant="outline"
              className="border-white/25 bg-white/5 text-white hover:border-white/50 hover:bg-white/10 hover:text-white"
            >
              看看项目
              <ArrowRight size={16} />
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}
