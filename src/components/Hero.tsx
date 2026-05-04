import avatar from '../assets/react.svg'
import { site } from '../data/site'
import { MotionReveal } from './MotionReveal'

/** 首页：主标题、简介、头像与快捷跳转 */
export default function Hero() {
  return (
    <section
      id="hero"
      className="relative overflow-hidden scroll-mt-20"
      aria-labelledby="hero-heading"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        aria-hidden
      >
        <div className="absolute -left-32 top-10 h-72 w-72 rounded-full bg-violet-600/30 blur-[100px]" />
        <div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-fuchsia-600/25 blur-[110px]" />
      </div>

      <div className="relative mx-auto flex max-w-5xl flex-col items-center gap-10 px-4 py-24 text-center md:flex-row md:items-center md:justify-between md:gap-12 md:py-28 md:text-left">
        <MotionReveal className="max-w-xl space-y-6">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-white/45">
            {site.role}
          </p>
          <h1
            id="hero-heading"
            className="text-4xl font-semibold tracking-tight md:text-5xl lg:text-[3.25rem] lg:leading-tight"
          >
            <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
              你好，我是 {site.displayName}
            </span>
          </h1>
          <p className="text-lg leading-relaxed text-white/75">{site.heroTagline}</p>
          <p className="text-base leading-relaxed text-white/55">{site.heroSecondary}</p>
          <div className="flex flex-wrap justify-center gap-3 pt-2 md:justify-start">
            <a
              href="#projects"
              className="rounded-lg bg-gradient-to-r from-violet-500 to-fuchsia-500 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-violet-500/25 transition-opacity hover:opacity-95"
            >
              查看项目
            </a>
            <a
              href="#contact"
              className="rounded-lg border border-white/20 px-5 py-2.5 text-sm font-medium text-white/90 transition-colors hover:border-white/40 hover:bg-white/5"
            >
              联系我
            </a>
          </div>
        </MotionReveal>

        <MotionReveal className="shrink-0" delay={0.08}>
          <img
            src={avatar}
            alt={`${site.displayName} 的头像`}
            width={176}
            height={176}
            loading="eager"
            decoding="async"
            className="rounded-full border border-white/15 bg-white/5 p-5 shadow-xl shadow-violet-500/15 ring-1 ring-white/10"
          />
        </MotionReveal>
      </div>
    </section>
  )
}
