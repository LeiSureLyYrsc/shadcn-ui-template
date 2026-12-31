import { useEffect, useState, type ReactNode } from 'react'
import { Layers3Icon } from 'lucide-react'
import { Toaster } from '@/components/ui/sonner'
import { LanguageToggle } from '@/components/language-toggle'
import { ThemeToggle } from '@/components/theme-toggle'
import { WallpaperBackdrop } from '@/components/layout/WallpaperBackdrop'
import { DEFAULT_AUTH_WALLPAPERS } from '@/config'
import { useAppSettings } from '@/context/app-settings'
import type { AuthWallpapersConfig } from '@/types'

function useIsDesktopAuth(): boolean {
  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false
    }
    return window.matchMedia('(min-width: 1024px)').matches
  })

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const mql = window.matchMedia('(min-width: 1024px)')
    const onChange = (event: MediaQueryListEvent) => setIsDesktop(event.matches)
    setIsDesktop(mql.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  return isDesktop
}

interface AuthStageProps {
  wallpapers?: AuthWallpapersConfig | null
  children: ReactNode
}

export function AuthStage({ wallpapers, children }: AuthStageProps) {
  const { settings } = useAppSettings()
  const isDesktop = useIsDesktopAuth()
  const resolved = wallpapers?.items?.length ? wallpapers : DEFAULT_AUTH_WALLPAPERS

  return (
    <div
      data-auth-stage=""
      className="relative flex min-h-screen w-full overflow-hidden bg-background"
    >
      {/* Desktop-only full-bleed wallpaper with L->R progressive Gaussian blur; mobile uses solid background */}
      {isDesktop && (
        <>
          <WallpaperBackdrop
            config={resolved}
            interactive
            blurMode="ltr"
            className="absolute inset-y-0 left-0 w-[64%]"
          />
          <div
            aria-hidden="true"
            className="app-auth-veil pointer-events-none absolute inset-0"
          />
        </>
      )}

      {/* Floating top-right language & theme controls */}
      <div className="absolute top-5 right-5 z-20 flex items-center gap-1 lg:top-6 lg:right-6">
        <LanguageToggle />
        <ThemeToggle />
      </div>

      {/* Right-aligned top-anchored form area */}
      <div className="relative z-10 flex min-h-screen w-full flex-col lg:ml-auto lg:w-1/2">
        <main className="flex flex-1 items-start justify-center px-6 pt-[clamp(4.5rem,14svh,7.75rem)] pb-12 lg:px-10 lg:pt-[clamp(5rem,17svh,10.5rem)]">
          <div className="app-auth-enter flex w-full max-w-[360px] flex-col gap-5">
            <div className="flex flex-col items-center">
              <div
                title={settings.siteName}
                className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm"
              >
                <Layers3Icon className="size-5" aria-hidden="true" />
              </div>
            </div>
            {children}
          </div>
        </main>
      </div>

      <Toaster position={settings.toastPosition} closeButton richColors />
    </div>
  )
}
