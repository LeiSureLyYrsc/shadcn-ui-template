import {
  DatabaseIcon,
  LayoutDashboardIcon,
  MessageSquareIcon,
  PaletteIcon,
  ScrollTextIcon,
  SettingsIcon,
  UsersIcon,
  type LucideIcon,
} from 'lucide-react'
import type { TranslateFn, TranslationKey } from '@/i18n'
import type {
  AuthWallpapersConfig,
  Locale,
  OverlayPosition,
  SiteSettings,
  UserProfile,
  WallpaperItem,
  WorkspaceCollection,
} from '@/types'

const rawAuthMode = String(import.meta.env.VITE_AUTH_MODE ?? 'demo').toLowerCase()
const rawLocale = String(import.meta.env.VITE_DEFAULT_LOCALE ?? 'zh-CN')

/**
 * 站点级核心配置（唯一入口）
 * 可通过 .env 覆盖 name / authMode / defaultLocale
 */
export const APP_CONFIG = {
  name: String(import.meta.env.VITE_APP_NAME || 'Shadcn Console'),
  favicon: '/favicon.svg',
  locale: (rawLocale === 'en-US' ? 'en-US' : 'zh-CN') as Locale,
  authMode: (rawAuthMode === 'api' ? 'api' : 'demo') as 'demo' | 'api',
  defaultTheme: 'system' as 'system' | 'light' | 'dark',
  allowRegistration: true,
  toastPosition: 'bottom-right' as OverlayPosition,
  loadingBar: {
    routePulseMs: 260,
  },
  mobileNav: {
    maxVisibleCompact: 3,
    maxVisibleWide: 4,
    wideBreakpointPx: 390,
  },
} as const

/**
 * Toast 与任务进度统一六宫格位置选项
 */
export const OVERLAY_POSITION_OPTIONS: ReadonlyArray<{
  value: OverlayPosition
  labelKey: TranslationKey
}> = [
  { value: 'top-left', labelKey: 'position.top-left' },
  { value: 'top-center', labelKey: 'position.top-center' },
  { value: 'top-right', labelKey: 'position.top-right' },
  { value: 'bottom-left', labelKey: 'position.bottom-left' },
  { value: 'bottom-center', labelKey: 'position.bottom-center' },
  { value: 'bottom-right', labelKey: 'position.bottom-right' },
]

/**
 * 后端 API 端点映射（VITE_AUTH_MODE=api 时生效）
 */
export const API_ENDPOINTS = {
  bootstrap: '/api/auth/bootstrap',
  me: '/api/auth/me',
  login: '/api/auth/login',
  register: '/api/auth/register',
  setup: '/api/auth/setup',
  password: '/api/auth/password',
  logout: '/api/auth/logout',
} as const

/**
 * localStorage 持久化键名
 */
export const STORAGE_KEYS = {
  settings: 'shadcn-template:settings',
  workspaces: 'shadcn-template:workspaces',
  auth: 'shadcn-template:auth',
} as const

/**
 * 演示模式默认用户（VITE_AUTH_MODE=demo 时使用）
 */
export const DEMO_USER: UserProfile = {
  id: 'demo-root',
  username: 'admin',
  displayName: 'Admin',
  email: 'a***n@example.com',
  role: 'root',
  status: 'active',
  department: '平台运维',
  createdAt: '2026-01-10T08:00:00Z',
}

/**
 * 认证页默认壁纸与轮换参数
 */
export const DEFAULT_WALLPAPER_ITEM: WallpaperItem = {
  id: 'default',
  url: '/wallpapers/default-auth.jpg',
  label: 'Default Wallpaper',
  builtin: true,
  source: 'builtin',
}

export const DEFAULT_AUTH_WALLPAPERS: AuthWallpapersConfig = {
  items: [DEFAULT_WALLPAPER_ITEM],
  rotationEnabled: true,
  intervalSeconds: 8,
  order: 'sequential',
  blurStrength: 6,
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: APP_CONFIG.name,
  allowRegistration: APP_CONFIG.allowRegistration,
  toastPosition: APP_CONFIG.toastPosition,
  locale: APP_CONFIG.locale,
  authWallpapers: DEFAULT_AUTH_WALLPAPERS,
}

/**
 * 模板自带的 GitHub 官方仓库侧边栏入口（基于本模板二次开发时请优先删除）
 */
export const TEMPLATE_REPO_LINK: {
  labelKey: TranslationKey
  href: string
} | null = {
  labelKey: 'nav.repoLink',
  href: 'https://github.com/LeiSureLyYrsc/shadcn-ui-template',
}

/**
 * 独立认证页路径
 */
export const AUTH_ROUTES = {
  login: '/login',
  register: '/register',
  recovery: '/recovery',
  setup: '/setup',
} as const

/**
 * 侧边栏菜单、顶栏面包屑与 ⌘K 快速跳转唯一数据源
 */
export interface NavSubPageConfig {
  hash: string
  labelKey: TranslationKey
  aliases?: readonly string[]
  keywords?: string[]
}

export interface NavItemConfig {
  to: string
  labelKey: TranslationKey
  shortLabelKey?: TranslationKey
  mobilePin?: boolean
  icon: LucideIcon
  end?: boolean
  adminOnly?: boolean
  collapsible?: boolean
  keywords?: string[]
  subPages?: readonly NavSubPageConfig[]
}

export interface NavGroupConfig {
  id: string
  labelKey: TranslationKey
  adminOnly?: boolean
  items: NavItemConfig[]
}

export const NAV_GROUPS: NavGroupConfig[] = [
  {
    id: 'workspace',
    labelKey: 'nav.group.workspace',
    items: [
      {
        to: '/',
        labelKey: 'nav.dashboard',
        shortLabelKey: 'nav.dashboard.short',
        mobilePin: true,
        icon: LayoutDashboardIcon,
        end: true,
        keywords: ['dashboard', 'home', 'overview', '首页', '仪表盘'],
        subPages: [
          { hash: 'page', labelKey: 'dashboard.tabPage', keywords: ['page', '页面', '示例'] },
          { hash: 'theme', labelKey: 'dashboard.tabTheme', keywords: ['theme', 'css', '主题', '令牌'] },
          { hash: 'cli', labelKey: 'dashboard.tabCli', keywords: ['cli', 'shadcn', '命令'] },
        ],
      },
      {
        to: '/records',
        labelKey: 'nav.records',
        shortLabelKey: 'nav.records.short',
        mobilePin: true,
        icon: DatabaseIcon,
        keywords: ['records', 'table', 'crud', '列表', '数据'],
      },
      {
        to: '/chat',
        labelKey: 'nav.chat',
        shortLabelKey: 'nav.chat.short',
        mobilePin: true,
        icon: MessageSquareIcon,
        keywords: ['chat', 'playground', 'ai', '对话'],
      },
      {
        to: '/logs',
        labelKey: 'nav.logs',
        shortLabelKey: 'nav.logs.short',
        mobilePin: true,
        icon: ScrollTextIcon,
        keywords: ['logs', 'audit', '日志'],
      },
      {
        to: '/components',
        labelKey: 'nav.components',
        shortLabelKey: 'nav.components.short',
        icon: PaletteIcon,
        collapsible: true,
        keywords: ['components', 'design', 'tokens', '组件', '规范'],
        subPages: [
          { hash: 'tokens', labelKey: 'comp.tabTokens', keywords: ['tokens', 'colors', '语义', '颜色'] },
          { hash: 'forms', labelKey: 'comp.tabForms', keywords: ['forms', 'input', '表单', '控件'] },
          { hash: 'overlays', labelKey: 'comp.tabOverlays', keywords: ['overlays', 'sheet', 'toast', '弹层', '反馈'] },
          { hash: 'content', labelKey: 'comp.tabContent', keywords: ['content', 'markdown', 'code', '内容', '代码'] },
        ],
      },
    ],
  },
  {
    id: 'admin',
    labelKey: 'nav.group.admin',
    adminOnly: true,
    items: [
      {
        to: '/admin/members',
        labelKey: 'nav.members',
        shortLabelKey: 'nav.members.short',
        icon: UsersIcon,
        adminOnly: true,
        keywords: ['members', 'users', 'team', '成员'],
      },
      {
        to: '/admin/settings',
        labelKey: 'nav.settings',
        shortLabelKey: 'nav.settings.short',
        icon: SettingsIcon,
        adminOnly: true,
        collapsible: true,
        keywords: ['settings', 'wallpaper', 'webhook', '设置'],
        subPages: [
          { hash: 'general', labelKey: 'settings.tabGeneral', keywords: ['general', 'site', 'toast', '基础'] },
          { hash: 'wallpaper', labelKey: 'settings.tabWallpaper', keywords: ['wallpaper', 'blur', '壁纸'] },
          {
            hash: 'notice',
            labelKey: 'settings.tabAlerts',
            aliases: ['alerts'],
            keywords: ['notice', 'alerts', 'webhook', '通知', '告警'],
          },
        ],
      },
    ],
  },
]

export function resolveRouteTitle(
  pathname: string,
  search = '',
  workspaces: WorkspaceCollection[] = [],
  t: TranslateFn,
): string {
  if (pathname === '/records' && search) {
    const params = new URLSearchParams(search)
    const workspaceId = params.get('workspace')
    if (workspaceId) {
      const ws = workspaces.find((item) => item.id === workspaceId)
      if (ws) return `${t('nav.records')} · ${ws.name}`
    }
  }

  for (const group of NAV_GROUPS) {
    for (const item of group.items) {
      if (
        item.end
          ? pathname === item.to
          : pathname === item.to || pathname.startsWith(`${item.to}/`)
      ) {
        return t(item.labelKey)
      }
    }
  }

  return t('nav.console')
}

export function resolveActiveSubPageHash(
  item: NavItemConfig,
  pathname: string,
  hash = '',
): string | null {
  if (!item.subPages?.length) return null
  const matchedRoute = item.end
    ? pathname === item.to
    : pathname === item.to || pathname.startsWith(`${item.to}/`)
  if (!matchedRoute) return null

  const raw = hash.replace(/^#/, '').trim()
  if (!raw) return item.subPages[0].hash

  let normalized = raw
  try {
    normalized = decodeURIComponent(raw).trim()
  } catch {
    normalized = raw
  }

  const sub = item.subPages.find(
    (entry) => entry.hash === normalized || entry.aliases?.includes(normalized),
  )
  return sub ? sub.hash : item.subPages[0].hash
}

export function resolveRouteSubTitle(
  pathname: string,
  hash = '',
  t: TranslateFn,
): string | null {
  const raw = hash.replace(/^#/, '').trim()
  if (!raw) return null
  let normalized = raw
  try {
    normalized = decodeURIComponent(raw)
  } catch {
    normalized = raw
  }

  for (const group of NAV_GROUPS) {
    for (const item of group.items) {
      const matchedRoute = item.end
        ? pathname === item.to
        : pathname === item.to || pathname.startsWith(`${item.to}/`)
      if (!matchedRoute || !item.subPages?.length) continue

      const sub = item.subPages.find(
        (entry) => entry.hash === normalized || entry.aliases?.includes(normalized),
      )
      return sub ? t(sub.labelKey) : null
    }
  }

  return null
}
