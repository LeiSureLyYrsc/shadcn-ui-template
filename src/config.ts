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
  blurStrength: 24,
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
 * 侧边栏菜单、顶栏面包屑与 ⌘K 快速跳转唯一数据源
 */
export interface NavItemConfig {
  to: string
  labelKey: TranslationKey
  shortLabelKey?: TranslationKey
  mobilePin?: boolean
  icon: LucideIcon
  end?: boolean
  adminOnly?: boolean
  keywords?: string[]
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
        keywords: ['components', 'design', 'tokens', '组件', '规范'],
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
        keywords: ['settings', 'wallpaper', 'webhook', '设置'],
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
