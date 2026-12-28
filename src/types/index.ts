export type UserRole = 'root' | 'admin' | 'user'

export interface UserProfile {
  id: string
  username: string
  displayName: string
  email: string | null
  role: UserRole
  status: 'active' | 'disabled'
  department: string
  createdAt: string | null
}

export interface WallpaperItem {
  id: string
  url: string
  label: string
  builtin?: boolean
  source?: 'builtin' | 'upload' | 'url'
}

export interface AuthWallpapersConfig {
  items: WallpaperItem[]
  rotationEnabled: boolean
  intervalSeconds: number
  order: 'sequential' | 'random'
  blurStrength: number
}

export type OverlayPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right'

export interface SiteSettings {
  siteName: string
  siteSubtitle: string
  allowRegistration: boolean
  statusBadgeText: string
  taskCardPosition: OverlayPosition
  toastPosition: OverlayPosition
  authWallpapers: AuthWallpapersConfig
}

export interface WorkspaceCollection {
  id: string
  name: string
  description: string
  itemCount: number
  isDefault: boolean
}

export interface FieldOption {
  label: string
  value: string
}

export interface FieldHint {
  name: string
  label: string
  description?: string
  input_type:
    | 'text'
    | 'password'
    | 'number'
    | 'boolean'
    | 'select'
    | 'textarea'
    | 'tags'
    | 'time'
    | 'cron'
    | 'json'
  required?: boolean
  default?: unknown
  placeholder?: string
  options?: FieldOption[]
  min_value?: number
  max_value?: number
  group?: string
}

export interface SettingsSectionSpec {
  id: string
  title: string
  description?: string
  fields: FieldHint[]
}

export interface DetailSection {
  id: string
  title: string
  kind: 'kv_grid' | 'progress_bars' | 'badge_list' | 'table' | 'alert'
  data: unknown
}

export interface TaskProgressItem {
  id: string
  title: string
  status: 'running' | 'completed' | 'failed'
  total: number
  done: number
  succeeded: number
  failed: number
  error?: string | null
}

export interface RecordItem {
  id: string
  name: string
  code: string
  workspaceId: string
  category: 'service' | 'pipeline' | 'dataset'
  status: 'active' | 'paused' | 'archived'
  owner: string
  usage: number
  limit: number
  tags: string[]
  updatedAt: string
  description: string
  metadata: Record<string, string | number | boolean>
}

export interface ActivityLogItem {
  id: number
  requestId: string
  createdAt: string
  actor: string
  module: string
  action: string
  level: 'info' | 'warning' | 'error'
  status: 'ok' | 'error'
  durationMs: number
  clientIp: string
  message: string
  detail: Record<string, unknown>
}

export interface MemberItem {
  id: string
  username: string
  email: string | null
  role: UserRole
  status: 'active' | 'disabled'
  team: string
  lastActiveAt: string | null
  createdAt: string
}

export interface WebhookItem {
  id: string
  name: string
  channel: 'feishu' | 'wecom' | 'slack' | 'generic'
  url: string
  enabled: boolean
  events: string[]
  lastTriggeredAt: string | null
}
