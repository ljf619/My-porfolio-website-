import { skills } from '../data/skills'
import { site } from '../data/site'
import { MotionReveal } from './MotionReveal'

/** 关于我：多段介绍 + 技能列表 */
export default function About() {
  return (
    <section
      id="about"
      className="scroll-mt-20 border-t border-white/10 bg-white/[0.02]"
    >
      <div className="mx-auto max-w-5xl px-4 py-16 md:px-8 md:py-24">
        <MotionReveal>
          <h2 className="mb-8 text-2xl font-semibold md:text-3xl">关于我</h2>
          <div className="mb-10 max-w-3xl space-y-5 text-white/75">
            {site.aboutParagraphs.map((para, i) => (
              <p key={i} className="leading-relaxed">
                {para}
              </p>
            ))}
          </div>
          <div>
            <h3 className="mb-4 text-sm font-medium uppercase tracking-wider text-white/50">
              技能
            </h3>
            <ul className="flex flex-wrap gap-2">
              {skills.map((name) => (
                <li
                  key={name}
                  className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-sm text-white/90"
                >
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </MotionReveal>
      </div>
    </section>
  )
}
