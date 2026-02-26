export default {
  /** 侧边栏主题 theme-dark / theme-light */
  sideTheme: 'theme-dark' as 'theme-dark' | 'theme-light',
  /** 是否显示设置面板 */
  showSettings: import.meta.env.VITE_SHOW_SETTINGS !== 'false',
  /** 是否显示 TagsView */
  tagsView: import.meta.env.VITE_TAGS_VIEW !== 'false',
  /** 是否固定头部 */
  fixedHeader: import.meta.env.VITE_FIXED_HEADER !== 'false',
  /** 是否显示侧边栏 Logo */
  sidebarLogo: import.meta.env.VITE_SIDEBAR_LOGO !== 'false',
  /** 是否使用动态标题 */
  dynamicTitle: import.meta.env.VITE_DYNAMIC_TITLE === 'true',
  /** 底部版权内容 */
  footerContent: import.meta.env.VITE_FOOTER_CONTENT || 'Copyright © 2025 RuoYi. All Rights Reserved.',
}
