import { motion, useReducedMotion } from 'framer-motion'
import type { Project } from '../data/projects'
import { projects } from '../data/projects'
import { MotionReveal } from './MotionReveal'

type ProjectCardProps = {
  project: Project
}

/** 单张项目卡片：截图、标题、描述、技术栈标签 */
function ProjectCard({ project }: ProjectCardProps) {
  const { title, description, imageUrl, stack, href } = project

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] transition-shadow hover:shadow-lg hover:shadow-violet-500/10">
      <a href={href} target="_blank" rel="noreferrer" className="group block">
        <img
          src={imageUrl}
          alt={`${title} 截图`}
          loading="lazy"
          decoding="async"
          className="aspect-video w-full bg-white/5 object-cover transition-opacity group-hover:opacity-95"
        />
      </a>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="text-lg font-semibold leading-snug">
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="text-white hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
          >
            {title}
          </a>
        </h3>
        <p className="flex-1 text-sm leading-relaxed text-white/70">
          {description}
        </p>
        <ul
          className="mt-auto flex flex-wrap gap-2 pt-1"
          aria-label={`${title} 技术栈`}
        >
          {stack.map((tech) => (
            <li key={tech}>
              <span className="inline-block rounded-md bg-gradient-to-r from-violet-500/20 to-fuchsia-500/20 px-2 py-0.5 text-xs font-medium text-violet-200">
                {tech}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}

const listVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 22 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
  },
}

/** 项目列表：从 `data/projects.ts` 渲染网格 */
export default function Projects() {
  const reduce = useReducedMotion()

  return (
    <section
      id="projects"
      className="mx-auto max-w-5xl scroll-mt-20 px-4 py-16 md:px-8 md:py-24"
    >
      <MotionReveal className="mb-10">
        <h2 className="text-2xl font-semibold md:text-3xl">项目展示</h2>
        <p className="mt-3 max-w-2xl text-white/60">
          以下为示例作品说明与占位截图，可在{' '}
          <code className="rounded bg-white/10 px-1.5 py-0.5 text-sm text-white/80">
            src/data/projects.ts
          </code>{' '}
          中替换为你的真实项目与预览图。
        </p>
      </MotionReveal>

      {projects.length === 0 ? (
        <p className="text-white/60">暂无项目，请在数据文件中添加条目。</p>
      ) : reduce ? (
        <ul className="grid gap-8 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <li key={p.id}>
              <ProjectCard project={p} />
            </li>
          ))}
        </ul>
      ) : (
        <motion.ul
          className="grid gap-8 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
          variants={listVariants}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
        >
          {projects.map((p) => (
            <motion.li key={p.id} variants={itemVariants}>
              <ProjectCard project={p} />
            </motion.li>
          ))}
        </motion.ul>
      )}
    </section>
  )
}
