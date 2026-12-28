import type { ReactNode } from 'react'
import { Layers3Icon } from 'lucide-react'
import { Toaster } from '@/components/ui/sonner'
import { LanguageToggle } from '@/components/language-toggle'
import { ThemeToggle } from '@/components/theme-toggle'
import { WallpaperBackdrop } from '@/components/layout/WallpaperBackdrop'
import { DEFAULT_AUTH_WALLPAPERS } from '@/config'
import { useAppSettings } from '@/context/app-settings'
import type { AuthWallpapersConfig } from '@/types'

interface AuthStageProps {
  wallpapers?: AuthWallpapersConfig | null
  children: ReactNode
}

export function AuthStage({ wallpapers, children }: AuthStageProps) {
  const { settings } = useAppSettings()
  const resolved = wallpapers?.items?.length ? wallpapers : DEFAULT_AUTH_WALLPAPERS

  return (
    <div
      data-auth-stage=""
      className="relative flex min-h-screen w-full overflow-hidden"
    >
      {/* Full-bleed wallpaper with progressive Gaussian blur (desktop: L->R, mobile: radial) */}
      <WallpaperBackdrop
        config={resolved}
        interactive
        blurMode="responsive"
        className="absolute inset-0 size-full"
      />

      {/* Right-aligned borderless frosted form pane (mirrored from passport.mahoutsukai.cn/login) */}
      <div className="app-auth-pane relative z-10 flex min-h-screen w-full flex-col lg:ml-auto lg:w-1/2">
        <header className="flex items-center justify-between gap-3 px-6 pt-6 lg:px-10 lg:pt-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
              <Layers3Icon className="size-4" />
            </div>
            <span className="truncate text-sm font-semibold tracking-tight">
              {settings.siteName}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center px-6 py-8 lg:px-10">
          <div className="app-auth-enter w-full max-w-[360px]">{children}</div>
        </main>
      </div>

      <Toaster position={settings.toastPosition} closeButton richColors />
    </div>
  )
}
