export const SITE = {
  /** 博客名称（可随时修改） */
  title: 'Mutsunn1 Journal',
  /** 页眉短标语 */
  tagline: 'Notes, Craft & Quiet Observations',
  /** 站点描述（用于 Meta / RSS） */
  description: '记录技术思考、工具折腾与日常观察的个人数字杂志。',
  /** 公开展示的作者代号（仅使用公开 GitHub ID，不含真实姓名） */
  author: 'mutsunn1',
  /** 线上站点地址 */
  url: 'https://mutsunn1.github.io',
  /** 公开 GitHub 主页 */
  githubUrl: 'https://github.com/mutsunn1',
  /** 语言 */
  lang: 'zh-CN',
  /** 顶部导航 */
  nav: [
    { label: '精选', href: '/' },
    { label: '归档', href: '/archive/' },
    { label: '关于', href: '/about/' },
  ],
} as const;
