import { useRef } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Spinner } from '@/components/ui/spinner'
import { ThemeProvider } from '@/components/theme-provider'
import { APP_CONFIG, NAV_GROUPS } from '@/config'
import { AppSettingsProvider, useAppSettings } from '@/context/app-settings'
import { AuthProvider, useAuth } from '@/context/auth'
import { TaskProgressProvider } from '@/context/task-progress'
import { I18nProvider } from '@/i18n'
import { AppSidebar } from '@/components/layout/AppSidebar'
import { MobileBottomNav } from '@/components/layout/MobileBottomNav'
import { TopBar } from '@/components/layout/TopBar'
import { TopLoadingBar } from '@/components/layout/TopLoadingBar'
import { LoginPage } from '@/pages/Login'
import { SetupPage } from '@/pages/Setup'
import { DashboardPage } from '@/pages/Dashboard'
import { RecordsPage } from '@/pages/Records'
import { ChatPlaygroundPage } from '@/pages/ChatPlayground'
import { ActivityLogsPage } from '@/pages/ActivityLogs'
import { ComponentsShowcasePage } from '@/pages/ComponentsShowcase'
import { MembersPage } from '@/pages/admin/Members'
import { SettingsPage } from '@/pages/admin/Settings'

type PageAnimClass =
  | 'app-page-enter'
  | 'app-page-slide-from-right'
  | 'app-page-slide-from-left'

function getMobileDockPaths(isAdmin: boolean): string[] {
  const isWideMobile =
    typeof window === 'undefined' || typeof window.matchMedia !== 'function'
      ? true
      : window.matchMedia(`(min-width: ${APP_CONFIG.mobileNav.wideBreakpointPx}px)`).matches
  const maxSlots = isWideMobile
    ? APP_CONFIG.mobileNav.maxVisibleWide
    : APP_CONFIG.mobileNav.maxVisibleCompact

  const allItems = NAV_GROUPS.filter((g) => !g.adminOnly || isAdmin).flatMap((g) =>
    g.items.filter((item) => !item.adminOnly || isAdmin),
  )
  const pinned = allItems.filter((item) => item.mobilePin)
  const unpinned = allItems.filter((item) => !item.mobilePin)
  return [...pinned, ...unpinned].slice(0, maxSlots).map((item) => item.to)
}

function resolveDockIndex(
  pathname: string,
  search: string,
  dockPaths: string[],
): number {
  if (pathname === '/records' && new URLSearchParams(search).has('workspace')) {
    return -1
  }
  return dockPaths.findIndex((p) =>
    p === '/' ? pathname === '/' : pathname === p || pathname.startsWith(`${p}/`),
  )
}

function SettingsRedirect() {
  const location = useLocation()
  return (
    <Navigate
      to={{
        pathname: '/admin/settings',
        search: location.search,
        hash: location.hash,
      }}
      replace
    />
  )
}

function ConsoleLayout() {
  const { user, initialized, loading } = useAuth()
  const location = useLocation()
  const prevRouteRef = useRef<{ key: string; dockIndex: number } | null>(null)
  const pageAnimRef = useRef<PageAnimClass>('app-page-enter')

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
      </div>
    )
  }

  if (!initialized) {
    return <Navigate to="/setup" replace />
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  const isAdmin = user.role === 'admin' || user.role === 'root'
  const dockPaths = getMobileDockPaths(isAdmin)
  const routeKey =
    location.pathname === '/records'
      ? `${location.pathname}${location.search}`
      : location.pathname
  const currentDockIndex = resolveDockIndex(location.pathname, location.search, dockPaths)

  if (prevRouteRef.current?.key !== routeKey) {
    const prev = prevRouteRef.current
    if (
      prev !== null &&
      prev.dockIndex >= 0 &&
      currentDockIndex >= 0 &&
      prev.dockIndex !== currentDockIndex
    ) {
      pageAnimRef.current =
        currentDockIndex > prev.dockIndex
          ? 'app-page-slide-from-right'
          : 'app-page-slide-from-left'
    } else {
      pageAnimRef.current = 'app-page-enter'
    }
    prevRouteRef.current = { key: routeKey, dockIndex: currentDockIndex }
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <TopBar />
        <div className="grid flex-1">
          <main
            data-page-focus
            tabIndex={-1}
            className="relative z-0 col-start-1 row-start-1 flex min-w-0 flex-col overflow-x-clip p-4 pb-[calc(7.25rem+env(safe-area-inset-bottom))] outline-none md:p-6"
          >
            <div key={routeKey} className={`${pageAnimRef.current} flex flex-1 flex-col`}>
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/records" element={<RecordsPage />} />
                <Route path="/chat" element={<ChatPlaygroundPage />} />
                <Route path="/logs" element={<ActivityLogsPage />} />
                <Route path="/components" element={<ComponentsShowcasePage />} />
                {isAdmin && (
                  <>
                    <Route path="/admin/members" element={<MembersPage />} />
                    <Route path="/admin/settings" element={<SettingsPage />} />
                    <Route path="/settings" element={<SettingsRedirect />} />
                  </>
                )}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
          </main>
          <PageToasterViewport />
        </div>
      </SidebarInset>
      <MobileBottomNav />
    </SidebarProvider>
  )
}

function PageToasterViewport() {
  const { settings } = useAppSettings()
  return (
    <div className="pointer-events-none sticky top-14 z-60 col-start-1 row-start-1 h-[calc(100svh-3.5rem)] max-h-full w-full p-4 pb-[calc(7rem+env(safe-area-inset-bottom))] md:pb-4">
      <div data-page-toaster="" className="relative size-full">
        <Toaster
          position={settings.toastPosition}
          closeButton
          richColors
          offset={0}
          mobileOffset={0}
        />
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AppSettingsProvider>
        <I18nProvider>
          <AuthProvider>
            <TooltipProvider>
              <TaskProgressProvider>
                <BrowserRouter>
                  <TopLoadingBar />
                  <Routes>
                    <Route path="/setup" element={<SetupPage />} />
                    <Route element={<LoginPage />}>
                      <Route path="/login" element={null} />
                      <Route path="/register" element={null} />
                      <Route path="/recovery" element={null} />
                    </Route>
                    <Route
                      path="/forgot-password"
                      element={<Navigate to="/recovery" replace />}
                    />
                    <Route path="/*" element={<ConsoleLayout />} />
                  </Routes>
                </BrowserRouter>
              </TaskProgressProvider>
            </TooltipProvider>
          </AuthProvider>
        </I18nProvider>
      </AppSettingsProvider>
    </ThemeProvider>
  )
}
