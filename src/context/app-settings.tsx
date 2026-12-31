import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { toast } from 'sonner'
import {
  APP_CONFIG,
  DEFAULT_AUTH_WALLPAPERS,
  DEFAULT_SITE_SETTINGS,
  STORAGE_KEYS,
} from '@/config'
import { INITIAL_WORKSPACES } from '@/data/mock-data'
import type {
  AuthWallpapersConfig,
  SiteSettings,
  WorkspaceCollection,
} from '@/types'

interface AppSettingsContextValue {
  settings: SiteSettings
  workspaces: WorkspaceCollection[]
  updateSettings: (patch: Partial<SiteSettings>) => void
  updateWallpapers: (next: AuthWallpapersConfig) => void
  resetWallpapers: () => void
  addWorkspace: (input: { name: string; description: string; isDefault?: boolean }) => WorkspaceCollection
}

const SETTINGS_SCHEMA_VERSION = 2

const AppSettingsContext = createContext<AppSettingsContextValue | null>(null)

function readJsonStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeJsonStorage(key: string, value: unknown): boolean {
  if (typeof window === 'undefined') return true
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function AppSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(() => {
    const stored = readJsonStorage<Partial<SiteSettings> & { _v?: number }>(
      STORAGE_KEYS.settings,
      {},
    )
    const rawWallpapers = stored.authWallpapers
    const storedItems =
      rawWallpapers?.items && rawWallpapers.items.length > 0
        ? rawWallpapers.items
        : DEFAULT_AUTH_WALLPAPERS.items
    const isLegacyBuiltinDefaultBlur =
      stored._v !== SETTINGS_SCHEMA_VERSION &&
      rawWallpapers?.blurStrength === 24 &&
      storedItems.length === 1 &&
      storedItems[0].id === DEFAULT_AUTH_WALLPAPERS.items[0].id
    return {
      siteName: stored.siteName || DEFAULT_SITE_SETTINGS.siteName,
      allowRegistration:
        typeof stored.allowRegistration === 'boolean'
          ? stored.allowRegistration
          : DEFAULT_SITE_SETTINGS.allowRegistration,
      toastPosition: stored.toastPosition || DEFAULT_SITE_SETTINGS.toastPosition,
      locale: stored.locale === 'en-US' ? 'en-US' : stored.locale === 'zh-CN' ? 'zh-CN' : DEFAULT_SITE_SETTINGS.locale,
      authWallpapers: {
        ...DEFAULT_AUTH_WALLPAPERS,
        ...(rawWallpapers ?? {}),
        items: storedItems,
        blurStrength: isLegacyBuiltinDefaultBlur
          ? DEFAULT_AUTH_WALLPAPERS.blurStrength
          : (rawWallpapers?.blurStrength ?? DEFAULT_AUTH_WALLPAPERS.blurStrength),
      },
    }
  })

  const [workspaces, setWorkspaces] = useState<WorkspaceCollection[]>(() =>
    readJsonStorage<WorkspaceCollection[]>(STORAGE_KEYS.workspaces, INITIAL_WORKSPACES),
  )

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.title = settings.siteName
      let iconLink = document.querySelector<HTMLLinkElement>("link[rel~='icon']")
      if (!iconLink) {
        iconLink = document.createElement('link')
        iconLink.rel = 'icon'
        iconLink.type = 'image/svg+xml'
        document.head.appendChild(iconLink)
      }
      if (iconLink.getAttribute('href') !== APP_CONFIG.favicon) {
        iconLink.href = APP_CONFIG.favicon
      }
    }
  }, [settings.siteName])

  const persistSettings = useCallback((next: SiteSettings) => {
    const ok = writeJsonStorage(STORAGE_KEYS.settings, {
      ...next,
      _v: SETTINGS_SCHEMA_VERSION,
    })
    if (!ok) {
      toast.warning('本地存储空间不足，本次壁纸变更仅在当前会话生效。')
    }
  }, [])

  const updateSettings = useCallback(
    (patch: Partial<SiteSettings>) => {
      setSettings((prev) => {
        const next: SiteSettings = { ...prev, ...patch }
        persistSettings(next)
        return next
      })
    },
    [persistSettings],
  )

  const updateWallpapers = useCallback(
    (authWallpapers: AuthWallpapersConfig) => {
      setSettings((prev) => {
        const next: SiteSettings = { ...prev, authWallpapers }
        persistSettings(next)
        return next
      })
    },
    [persistSettings],
  )

  const resetWallpapers = useCallback(() => {
    updateWallpapers(DEFAULT_AUTH_WALLPAPERS)
  }, [updateWallpapers])

  const addWorkspace = useCallback(
    (input: { name: string; description: string; isDefault?: boolean }) => {
      const id = `ws-${Date.now().toString(36)}`
      const created: WorkspaceCollection = {
        id,
        name: input.name.trim(),
        description: input.description.trim() || '自定义项目空间',
        itemCount: 0,
        isDefault: Boolean(input.isDefault),
      }
      setWorkspaces((prev) => {
        const base = created.isDefault
          ? prev.map((item) => ({ ...item, isDefault: false }))
          : prev
        const next = [...base, created]
        writeJsonStorage(STORAGE_KEYS.workspaces, next)
        return next
      })
      return created
    },
    [],
  )

  return (
    <AppSettingsContext.Provider
      value={{
        settings,
        workspaces,
        updateSettings,
        updateWallpapers,
        resetWallpapers,
        addWorkspace,
      }}
    >
      {children}
    </AppSettingsContext.Provider>
  )
}

export function useAppSettings(): AppSettingsContextValue {
  const ctx = useContext(AppSettingsContext)
  if (!ctx) throw new Error('useAppSettings must be used inside AppSettingsProvider')
  return ctx
}
