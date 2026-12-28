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
import type {
  AuthWallpapersConfig,
  OverlayPosition,
  SiteSettings,
  UserProfile,
  WallpaperItem,
  WorkspaceCollection,
} from '@/types'

const rawAuthMode = String(import.meta.env.VITE_AUTH_MODE ?? 'demo').toLowerCase()

/**
 * 站点级核心配置（唯一入口）
 * 可通过 .env 覆盖 name / subtitle / authMode
 */
export const APP_CONFIG = {
  name: String(import.meta.env.VITE_APP_NAME || 'Shadcn Console'),
  subtitle: String(
    import.meta.env.VITE_APP_SUBTITLE || 'React 19 + shadcn/ui 控制台模板',
  ),
  favicon: '/favicon.svg',
  locale: 'zh-CN',
  authMode: (rawAuthMode === 'api' ? 'api' : 'demo') as 'demo' | 'api',
  defaultTheme: 'system' as 'system' | 'light' | 'dark',
  allowRegistration: true,
  statusBadgeText: '系统正常',
  taskCardPosition: 'bottom-left' as OverlayPosition,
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
 * 进度卡片与 Toast 通用六宫格位置选项
 */
export const OVERLAY_POSITION_OPTIONS: ReadonlyArray<{
  value: OverlayPosition
  label: string
}> = [
  { value: 'top-left', label: '左上' },
  { value: 'top-center', label: '中上' },
  { value: 'top-right', label: '右上' },
  { value: 'bottom-left', label: '左下' },
  { value: 'bottom-center', label: '中下' },
  { value: 'bottom-right', label: '右下' },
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
  label: '默认壁纸',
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
  siteSubtitle: APP_CONFIG.subtitle,
  allowRegistration: APP_CONFIG.allowRegistration,
  statusBadgeText: APP_CONFIG.statusBadgeText,
  taskCardPosition: APP_CONFIG.taskCardPosition,
  toastPosition: APP_CONFIG.toastPosition,
  authWallpapers: DEFAULT_AUTH_WALLPAPERS,
}

/**
 * 模板自带的 GitHub 官方仓库侧边栏入口（基于本模板二次开发时请优先删除）
 */
export const TEMPLATE_REPO_LINK: {
  label: string
  href: string
} | null = {
  label: 'GitHub 官方仓库',
  href: 'https://github.com/LeiSureLyYrsc/shadcn-ui-template',
}

/**
 * 侧边栏菜单、顶栏面包屑与 ⌘K 快速跳转唯一数据源
 */
export interface NavItemConfig {
  to: string
  label: string
  shortLabel?: string
  mobilePin?: boolean
  description?: string
  icon: LucideIcon
  end?: boolean
  adminOnly?: boolean
  keywords?: string[]
}

export interface NavGroupConfig {
  id: string
  label: string
  adminOnly?: boolean
  items: NavItemConfig[]
}

export const NAV_GROUPS: NavGroupConfig[] = [
  {
    id: 'workspace',
    label: '工作台',
    items: [
      {
        to: '/',
        label: '概览仪表盘',
        shortLabel: '仪表盘',
        mobilePin: true,
        description: 'KPI 指标、趋势图表与快速接入示例',
        icon: LayoutDashboardIcon,
        end: true,
        keywords: ['dashboard', 'home', 'overview', '首页'],
      },
      {
        to: '/records',
        label: '数据与任务',
        shortLabel: '数据',
        mobilePin: true,
        description: '筛选、抽屉表单、异步开关与详情视图',
        icon: DatabaseIcon,
        keywords: ['records', 'table', 'crud', '列表'],
      },
      {
        to: '/chat',
        label: '流式对话演示',
        shortLabel: '对话',
        mobilePin: true,
        description: 'MessageScroller、Bubble 与折叠 Trace',
        icon: MessageSquareIcon,
        keywords: ['chat', 'playground', 'ai', '对话'],
      },
      {
        to: '/logs',
        label: '操作日志',
        shortLabel: '日志',
        mobilePin: true,
        description: '多条件筛选与右侧详情抽屉',
        icon: ScrollTextIcon,
        keywords: ['logs', 'audit', '日志'],
      },
      {
        to: '/components',
        label: '组件规范',
        shortLabel: '规范',
        description: 'Neutral 令牌、表单校验、弹层与代码高亮',
        icon: PaletteIcon,
        keywords: ['components', 'design', 'tokens', '组件'],
      },
    ],
  },
  {
    id: 'admin',
    label: '系统管理',
    adminOnly: true,
    items: [
      {
        to: '/admin/members',
        label: '成员管理',
        shortLabel: '成员',
        description: '角色、状态切换与账户编辑',
        icon: UsersIcon,
        adminOnly: true,
        keywords: ['members', 'users', 'team', '成员'],
      },
      {
        to: '/admin/settings',
        label: '系统设置',
        shortLabel: '设置',
        description: '站点配置、登录壁纸与通知诊断',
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
): string {
  if (pathname === '/records' && search) {
    const params = new URLSearchParams(search)
    const workspaceId = params.get('workspace')
    if (workspaceId) {
      const ws = workspaces.find((item) => item.id === workspaceId)
      if (ws) return `数据与任务 · ${ws.name}`
    }
  }

  for (const group of NAV_GROUPS) {
    for (const item of group.items) {
      if (
        item.end
          ? pathname === item.to
          : pathname === item.to || pathname.startsWith(`${item.to}/`)
      ) {
        return item.label
      }
    }
  }

  return '控制台'
}
