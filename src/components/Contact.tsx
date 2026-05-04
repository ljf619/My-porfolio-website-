import { site } from '../data/site'
import { MotionReveal } from './MotionReveal'

const linkEntries = Object.entries(site.links)

/** 联系方式：邮箱与外链列表 */
export default function Contact() {
  return (
    <section
      id="contact"
      className="scroll-mt-20 border-t border-white/10 bg-white/[0.02]"
    >
      <div className="mx-auto max-w-5xl px-4 py-16 md:px-8 md:py-24">
        <MotionReveal>
          <h2 className="mb-3 text-2xl font-semibold md:text-3xl">联系方式</h2>
          <p className="mb-10 max-w-2xl text-white/65">
            有合作、兼职或技术交流欢迎来信；邮件一般在 1–2 个工作日内回复。
          </p>

          <div className="grid gap-6 md:grid-cols-2">
            <a
              href={`mailto:${site.email}`}
              className="group rounded-xl border border-white/10 bg-white/[0.04] p-6 transition-colors hover:border-violet-500/40 hover:bg-white/[0.06]"
            >
              <p className="text-xs font-medium uppercase tracking-wider text-white/45">
                邮箱
              </p>
              <p className="mt-2 bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-lg font-semibold text-transparent group-hover:opacity-90">
                {site.email}
              </p>
            </a>

            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-6">
              <p className="text-xs font-medium uppercase tracking-wider text-white/45">
                社交网络
              </p>
              <ul className="mt-4 flex flex-col gap-3">
                {linkEntries.map(([key, { label, href }]) => (
                  <li key={key}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 text-white/90 underline-offset-4 transition-colors hover:text-white hover:underline"
                    >
                      {label}
                      <span aria-hidden className="text-white/35">
                        ↗
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </MotionReveal>
      </div>
    </section>
  )
}
