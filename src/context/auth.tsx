import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { API_ENDPOINTS, APP_CONFIG, DEMO_USER, STORAGE_KEYS } from '@/config'
import { apiFetch } from '@/lib/api'
import type { UserProfile, UserRole } from '@/types'

interface StoredDemoAuth {
  initialized: boolean
  user: UserProfile | null
}

interface AuthContextValue {
  user: UserProfile | null
  initialized: boolean
  loading: boolean
  isDemoMode: boolean
  login: (input: { username: string; password: string }) => Promise<void>
  register: (input: { username: string; email?: string | null; password: string }) => Promise<void>
  setupAdmin: (input: { username: string; email?: string | null; password: string }) => Promise<void>
  changePassword: (input: { currentPassword: string; newPassword: string }) => Promise<void>
  logout: () => Promise<void>
  switchDemoRole: (role: UserRole) => void
  refresh: () => Promise<void>
}

function readDemoAuth(): StoredDemoAuth {
  if (typeof window === 'undefined') {
    return { initialized: true, user: DEMO_USER }
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.auth)
    if (!raw) {
      return { initialized: true, user: DEMO_USER }
    }
    const parsed = JSON.parse(raw) as Partial<StoredDemoAuth>
    return {
      initialized: parsed.initialized ?? true,
      user: parsed.user === undefined ? DEMO_USER : parsed.user,
    }
  } catch {
    return { initialized: true, user: DEMO_USER }
  }
}

function writeDemoAuth(state: StoredDemoAuth): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEYS.auth, JSON.stringify(state))
  } catch {
    // ignore storage errors
  }
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const isDemoMode = APP_CONFIG.authMode === 'demo'
  const [user, setUser] = useState<UserProfile | null>(() =>
    isDemoMode ? readDemoAuth().user : null,
  )
  const [initialized, setInitialized] = useState<boolean>(() =>
    isDemoMode ? readDemoAuth().initialized : true,
  )
  const [loading, setLoading] = useState<boolean>(!isDemoMode)

  const refresh = useCallback(async () => {
    if (isDemoMode) {
      const saved = readDemoAuth()
      setInitialized(saved.initialized)
      setUser(saved.user)
      setLoading(false)
      return
    }
    setLoading(true)
    try {
      const boot = await apiFetch<{ initialized: boolean }>(API_ENDPOINTS.bootstrap)
      setInitialized(boot.initialized)
      if (!boot.initialized) {
        setUser(null)
        return
      }
      try {
        const me = await apiFetch<{ user: UserProfile }>(API_ENDPOINTS.me)
        setUser(me.user)
      } catch {
        setUser(null)
      }
    } finally {
      setLoading(false)
    }
  }, [isDemoMode])

  useEffect(() => {
    if (!isDemoMode) {
      void refresh()
    }
  }, [isDemoMode, refresh])

  const login = useCallback(
    async ({ username, password }: { username: string; password: string }) => {
      if (isDemoMode) {
        const nextUser: UserProfile = {
          ...DEMO_USER,
          id: `demo-${Date.now().toString(36)}`,
          username: username.trim() || 'admin',
          displayName: username.trim() || 'Admin',
        }
        setUser(nextUser)
        setInitialized(true)
        writeDemoAuth({ initialized: true, user: nextUser })
        return
      }
      const res = await apiFetch<{ user: UserProfile }>(API_ENDPOINTS.login, {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      })
      setUser(res.user)
      setInitialized(true)
    },
    [isDemoMode],
  )

  const register = useCallback(
    async ({
      username,
      email,
      password,
    }: {
      username: string
      email?: string | null
      password: string
    }) => {
      if (isDemoMode) {
        const nextUser: UserProfile = {
          id: `demo-${Date.now().toString(36)}`,
          username: username.trim(),
          displayName: username.trim(),
          email: email?.trim() || null,
          role: 'user',
          status: 'active',
          department: '默认团队',
          createdAt: new Date().toISOString(),
        }
        setUser(nextUser)
        setInitialized(true)
        writeDemoAuth({ initialized: true, user: nextUser })
        return
      }
      const res = await apiFetch<{ user: UserProfile }>(API_ENDPOINTS.register, {
        method: 'POST',
        body: JSON.stringify({ username, email: email || null, password }),
      })
      setUser(res.user)
      setInitialized(true)
    },
    [isDemoMode],
  )

  const setupAdmin = useCallback(
    async ({
      username,
      email,
      password,
    }: {
      username: string
      email?: string | null
      password: string
    }) => {
      if (isDemoMode) {
        const nextUser: UserProfile = {
          ...DEMO_USER,
          username: username.trim() || 'admin',
          displayName: username.trim() || 'Admin',
          email: email?.trim() || DEMO_USER.email,
          createdAt: new Date().toISOString(),
        }
        setUser(nextUser)
        setInitialized(true)
        writeDemoAuth({ initialized: true, user: nextUser })
        return
      }
      const res = await apiFetch<{ user: UserProfile }>(API_ENDPOINTS.setup, {
        method: 'POST',
        body: JSON.stringify({ username, email: email || null, password }),
      })
      setUser(res.user)
      setInitialized(true)
    },
    [isDemoMode],
  )

  const changePassword = useCallback(
    async ({
      currentPassword,
      newPassword,
    }: {
      currentPassword: string
      newPassword: string
    }) => {
      if (isDemoMode) {
        await new Promise((resolve) => window.setTimeout(resolve, 300))
        return
      }
      await apiFetch(API_ENDPOINTS.password, {
        method: 'POST',
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      })
    },
    [isDemoMode],
  )

  const logout = useCallback(async () => {
    if (isDemoMode) {
      setUser(null)
      writeDemoAuth({ initialized: true, user: null })
      return
    }
    await apiFetch(API_ENDPOINTS.logout, { method: 'POST' }).catch(() => undefined)
    setUser(null)
  }, [isDemoMode])

  const switchDemoRole = useCallback(
    (role: UserRole) => {
      if (!isDemoMode || !user) return
      const updated: UserProfile = { ...user, role }
      setUser(updated)
      writeDemoAuth({ initialized: true, user: updated })
    },
    [isDemoMode, user],
  )

  return (
    <AuthContext.Provider
      value={{
        user,
        initialized,
        loading,
        isDemoMode,
        login,
        register,
        setupAdmin,
        changePassword,
        logout,
        switchDemoRole,
        refresh,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
