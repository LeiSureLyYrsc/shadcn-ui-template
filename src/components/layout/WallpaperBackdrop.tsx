import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PauseIcon,
  PlayIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DEFAULT_WALLPAPER_ITEM } from '@/config'
import { useI18n } from '@/i18n'
import { cn } from '@/lib/utils'
import type { AuthWallpapersConfig } from '@/types'

const LTR_BLUR_LAYERS = [
  { factor: 0.18, mask: 'linear-gradient(to right, transparent 28%, black 52%)' },
  { factor: 0.44, mask: 'linear-gradient(to right, transparent 42%, black 66%)' },
  { factor: 0.74, mask: 'linear-gradient(to right, transparent 56%, black 80%)' },
  { factor: 1.0, mask: 'linear-gradient(to right, transparent 70%, black 94%)' },
] as const

interface WallpaperBackdropProps {
  config?: AuthWallpapersConfig | null
  interactive?: boolean
  activeIndexOverride?: number
  blurMode?: 'ltr' | 'none'
  className?: string
}

function BlurredImageStack({
  src,
  blurStrength,
}: {
  src: string
  blurStrength: number
}) {
  return (
    <>
      {LTR_BLUR_LAYERS.map((layer, idx) => {
        const px = Math.max(0.5, +(blurStrength * layer.factor).toFixed(2))
        const style: CSSProperties = {
          filter: `blur(${px}px)`,
          maskImage: layer.mask,
          WebkitMaskImage: layer.mask,
        }
        return (
          <img
            key={`ltr-${idx}`}
            src={src}
            alt=""
            aria-hidden="true"
            draggable={false}
            decoding="async"
            style={style}
            className="pointer-events-none absolute inset-0 size-full object-cover object-center"
          />
        )
      })}
    </>
  )
}

export function WallpaperBackdrop({
  config,
  interactive = false,
  activeIndexOverride,
  blurMode = 'ltr',
  className,
}: WallpaperBackdropProps) {
  const { t } = useI18n()
  const items = useMemo(
    () => (config?.items && config.items.length > 0 ? config.items : [DEFAULT_WALLPAPER_ITEM]),
    [config?.items],
  )
  const rotationEnabled = config?.rotationEnabled ?? true
  const intervalSeconds = Math.max(3, Math.min(300, config?.intervalSeconds ?? 8))
  const order = config?.order ?? 'sequential'
  const blurStrength = Math.max(0, Math.min(48, config?.blurStrength ?? 6))

  const [internalIndex, setInternalIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({})

  const activeIndex =
    activeIndexOverride !== undefined
      ? Math.max(0, Math.min(items.length - 1, activeIndexOverride))
      : internalIndex % items.length

  useEffect(() => {
    setInternalIndex((prev) => (prev >= items.length ? 0 : prev))
  }, [items.length])

  useEffect(() => {
    if (activeIndexOverride !== undefined || !rotationEnabled || paused || items.length <= 1) {
      return
    }
    const reduceMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) return

    const timer = window.setInterval(() => {
      if (document.documentElement.classList.contains('app-theme-transition')) {
        return
      }
      setInternalIndex((prev) => {
        if (order === 'random' && items.length > 1) {
          let next = Math.floor(Math.random() * items.length)
          if (next === prev) {
            next = (prev + 1) % items.length
          }
          return next
        }
        return (prev + 1) % items.length
      })
    }, intervalSeconds * 1000)

    return () => window.clearInterval(timer)
  }, [activeIndexOverride, rotationEnabled, paused, items.length, intervalSeconds, order])

  const goPrev = () => {
    setInternalIndex((prev) => (prev - 1 + items.length) % items.length)
  }

  const goNext = () => {
    setInternalIndex((prev) => (prev + 1) % items.length)
  }

  return (
    <div className={cn('relative overflow-hidden bg-stage', className)}>
      {/* Cross-fading wallpaper layers with inline CSS filter:blur + mask-image progressive blur */}
      {items.map((item, idx) => {
        const isActive = idx === activeIndex
        const src = failedIds[item.id] ? DEFAULT_WALLPAPER_ITEM.url : item.url
        return (
          <div
            key={`${item.id}-${idx}`}
            className={cn(
              'pointer-events-none absolute inset-0 overflow-hidden transition-[opacity,transform] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-opacity',
              isActive ? 'scale-[1.06] opacity-100' : 'scale-[1.09] opacity-0',
            )}
          >
            {/* Sharp base wallpaper */}
            <img
              src={src}
              alt={item.label || t('wp.alt')}
              draggable={false}
              fetchPriority={isActive ? 'high' : 'low'}
              decoding="async"
              onError={() => {
                if (!failedIds[item.id] && src !== DEFAULT_WALLPAPER_ITEM.url) {
                  setFailedIds((prev) => ({ ...prev, [item.id]: true }))
                }
              }}
              className="pointer-events-none absolute inset-0 size-full object-cover object-center"
            />

            {/* Progressive desktop L->R Gaussian blur stack (inline styles bypass LightningCSS stripping) */}
            {blurStrength > 0 && blurMode === 'ltr' && (
              <BlurredImageStack src={src} blurStrength={blurStrength} />
            )}
          </div>
        )
      })}

      {/* Minimal rotation controls only when multiple wallpapers exist */}
      {interactive && items.length > 1 && (
        <div
          data-wallpaper-controls=""
          className="absolute bottom-5 left-5 z-20 flex items-center gap-1 rounded-full border border-border/60 bg-background/65 px-1.5 py-1 shadow-sm backdrop-blur-md"
        >
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={t('wp.prev')}
            onClick={goPrev}
          >
            <ChevronLeftIcon />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={paused ? t('wp.play') : t('wp.pause')}
            onClick={() => setPaused((prev) => !prev)}
          >
            {paused ? <PlayIcon /> : <PauseIcon />}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={t('wp.next')}
            onClick={goNext}
          >
            <ChevronRightIcon />
          </Button>
          <div className="flex items-center gap-1 px-1.5" aria-hidden="true">
            {items.map((item, idx) => (
              <span
                key={`dot-${item.id}`}
                className={cn(
                  'h-1.5 rounded-full transition-all duration-300',
                  idx === activeIndex ? 'w-4 bg-foreground' : 'w-1.5 bg-foreground/30',
                )}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
