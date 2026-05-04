import { useState } from 'react'
import { site } from '../data/site'

const links = [
  { href: '#hero', label: '首页' },
  { href: '#about', label: '关于我' },
  { href: '#projects', label: '项目' },
  { href: '#contact', label: '联系' },
] as const

/** 粘性顶栏：桌面横向导航，移动端折叠菜单 */
export default function Header() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0a0a0a]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 md:px-8">
        <a
          href="#hero"
          className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-lg font-semibold text-transparent"
          onClick={() => setOpen(false)}
        >
          {site.brand}
        </a>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg border border-white/15 p-2 text-white md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? '关闭菜单' : '打开菜单'}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="sr-only">{open ? '关闭' : '菜单'}</span>
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden
          >
            {open ? (
              <path d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>

        <nav className="hidden items-center gap-1 md:flex md:gap-4" aria-label="主导航">
          {links.map(({ href, label }) => (
            <a
              key={href}
              href={href}
              className="rounded-md px-3 py-2 text-sm text-white/80 transition-colors hover:bg-white/5 hover:text-white md:text-base"
            >
              {label}
            </a>
          ))}
        </nav>
      </div>

      <nav
        id="mobile-nav"
        className={`border-t border-white/10 bg-[#0a0a0a]/95 md:hidden ${open ? 'block' : 'hidden'}`}
        aria-hidden={!open}
      >
        <ul className="mx-auto flex max-w-5xl flex-col gap-1 px-4 py-3">
          {links.map(({ href, label }) => (
            <li key={href}>
              <a
                href={href}
                className="block rounded-lg px-3 py-3 text-white/90 hover:bg-white/5"
                onClick={() => setOpen(false)}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
