import type { ReactNode } from 'react'
import { Toaster } from '@/components/ui/sonner'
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
      {/* Full-bleed wallpaper with progressive Gaussian blur (desktop: L->R, mobile: outside-in) */}
      <WallpaperBackdrop
        config={resolved}
        interactive
        blurMode="responsive"
        className="absolute inset-0 size-full"
      />

      {/* Floating theme toggle */}
      <div className="absolute top-4 right-4 z-20 rounded-full border border-border/50 bg-background/70 shadow-sm backdrop-blur-md lg:top-5 lg:right-5">
        <ThemeToggle />
      </div>

      {/* Auth card floating directly above the blurred zone */}
      <div className="relative z-10 flex min-h-screen w-full items-center justify-center p-5 sm:p-8 lg:justify-end lg:pr-14 xl:pr-24">
        <div className="app-auth-enter w-full max-w-md">{children}</div>
      </div>

      <Toaster position={settings.toastPosition} closeButton richColors />
    </div>
  )
}
