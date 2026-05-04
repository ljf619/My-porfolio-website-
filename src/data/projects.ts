/** 单个作品卡片 */
export type Project = {
  id: string
  title: string
  description: string
  /** 截图：建议使用 `public/` 下的 PNG/WebP，或外链 */
  imageUrl: string
  stack: string[]
  href: string
}

/** 作品列表 — 将截图换成真实预览图即可 */
export const projects: Project[] = [
  {
    id: 'portfolio',
    title: '个人作品集站点',
    description:
      '深色主题单页站点：粘性导航、锚点滚动、项目卡片懒加载；技术栈与 PRD 对齐，便于后续扩展多路由或 CMS。',
    imageUrl: '/vite.svg',
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Vite'],
    href: 'https://vite.dev',
  },
  {
    id: 'dashboard',
    title: '数据仪表盘原型',
    description:
      '面向运营的可视化看板原型：卡片布局、图表占位与筛选区块，强调信息层级与暗色下的可读性。',
    imageUrl: '/react.svg',
    stack: ['React', 'Tailwind CSS', 'Charts'],
    href: 'https://react.dev',
  },
  {
    id: 'devtools',
    title: '本地开发小工具',
    description:
      '命令行与简易 UI 结合的内部工具：批量重命名、环境检查脚本等，减少重复手工操作。',
    imageUrl: '/favicon.svg',
    stack: ['Node.js', 'TypeScript', 'CLI'],
    href: 'https://nodejs.org',
  },
]
