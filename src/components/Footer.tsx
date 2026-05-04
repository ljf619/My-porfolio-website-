import { site } from '../data/site'

/** 页脚版权与返回顶部 */
export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-white/10 py-10 text-center text-sm text-white/50">
      <p>
        © {year} {site.displayName}.{' '}
        <a
          href="#hero"
          className="text-white/65 underline-offset-2 hover:text-white hover:underline"
        >
          返回顶部
        </a>
      </p>
      <p className="mt-2 text-xs text-white/35">
        Built with React, TypeScript, Vite & Tailwind CSS
      </p>
    </footer>
  )
}
