import { useEffect, useRef, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface SmoothPageHeightProps {
  routeKey: string
  children: ReactNode
  className?: string
}

const SHRINK_DURATION_MS = 340
const SHRINK_THRESHOLD_PX = 8

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Prevents abrupt upward snap when a page shortens (via route swap, filter,
 * or row removal) by smoothly easing the wrapper min-height and scroll position.
 *
 * NOTE: Inner wrapper intentionally omits `flex-1` so it always reports its
 * natural content height rather than stretching to match `min-height`.
 */
export function SmoothPageHeight({
  routeKey,
  children,
  className,
}: SmoothPageHeightProps) {
  const outerRef = useRef<HTMLDivElement | null>(null)
  const innerRef = useRef<HTMLDivElement | null>(null)
  const lastHeightRef = useRef<number | null>(null)
  const lastWidthRef = useRef<number | null>(null)
  const lastRouteRef = useRef(routeKey)
  const currentVisualHeightRef = useRef<number | null>(null)
  const rafRef = useRef<number | null>(null)
  const scrollCancelledRef = useRef(false)

  useEffect(() => {
    const outerEl = outerRef.current
    const innerEl = innerRef.current
    if (!outerEl || !innerEl) return

    const stopAnimation = () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
      outerEl.style.minHeight = ''
    }

    const onUserScroll = () => {
      scrollCancelledRef.current = true
    }

    window.addEventListener('wheel', onUserScroll, { passive: true })
    window.addEventListener('touchstart', onUserScroll, { passive: true })

    const handleMeasure = () => {
      const nextHeight = innerEl.offsetHeight
      const nextWidth = innerEl.offsetWidth
      const routeChanged = lastRouteRef.current !== routeKey
      lastRouteRef.current = routeKey

      const prevWidth = lastWidthRef.current
      const prevVisualHeight =
        currentVisualHeightRef.current ?? lastHeightRef.current

      lastHeightRef.current = nextHeight
      lastWidthRef.current = nextWidth

      if (prevWidth === null || prevVisualHeight === null) {
        currentVisualHeightRef.current = nextHeight
        return
      }

      if (Math.abs(nextWidth - prevWidth) > 1) {
        stopAnimation()
        currentVisualHeightRef.current = nextHeight
        return
      }

      if (prefersReducedMotion()) {
        stopAnimation()
        currentVisualHeightRef.current = nextHeight
        if (routeChanged && window.scrollY > 0) {
          window.scrollTo({ top: 0, behavior: 'instant' })
        }
        return
      }

      if (nextHeight < prevVisualHeight - SHRINK_THRESHOLD_PX) {
        if (rafRef.current !== null) {
          window.cancelAnimationFrame(rafRef.current)
          rafRef.current = null
        }

        const startHeight = prevVisualHeight
        const startScrollY = window.scrollY
        const docExtra = Math.max(
          0,
          document.documentElement.scrollHeight - outerEl.offsetHeight,
        )
        const targetMaxScrollY = Math.max(
          0,
          nextHeight + docExtra - window.innerHeight,
        )
        const targetScrollY = routeChanged
          ? 0
          : Math.min(startScrollY, targetMaxScrollY)
        const shouldSyncScroll = startScrollY > targetScrollY

        scrollCancelledRef.current = false
        outerEl.style.minHeight = `${startHeight}px`
        const startTime = performance.now()

        const tick = (now: number) => {
          const progress = Math.min(1, (now - startTime) / SHRINK_DURATION_MS)
          const eased = 1 - Math.pow(1 - progress, 3)
          const nextMinHeight =
            startHeight + (nextHeight - startHeight) * eased
          outerEl.style.minHeight = `${nextMinHeight}px`
          currentVisualHeightRef.current = nextMinHeight

          if (shouldSyncScroll && !scrollCancelledRef.current) {
            const nextScrollY =
              startScrollY + (targetScrollY - startScrollY) * eased
            window.scrollTo({ top: nextScrollY, behavior: 'instant' })
          }

          if (progress < 1) {
            rafRef.current = window.requestAnimationFrame(tick)
          } else {
            rafRef.current = null
            outerEl.style.minHeight = ''
            currentVisualHeightRef.current = nextHeight
          }
        }

        rafRef.current = window.requestAnimationFrame(tick)
        return
      }

      // Content grew or stayed similar size
      stopAnimation()
      currentVisualHeightRef.current = nextHeight
      if (routeChanged && window.scrollY > 0) {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    }

    handleMeasure()

    if (typeof ResizeObserver === 'undefined') {
      return () => {
        stopAnimation()
        window.removeEventListener('wheel', onUserScroll)
        window.removeEventListener('touchstart', onUserScroll)
      }
    }

    const observer = new ResizeObserver(handleMeasure)
    observer.observe(innerEl)

    return () => {
      stopAnimation()
      observer.disconnect()
      window.removeEventListener('wheel', onUserScroll)
      window.removeEventListener('touchstart', onUserScroll)
    }
  }, [routeKey])

  return (
    <div ref={outerRef} className={cn('w-full', className)}>
      <div ref={innerRef} className="w-full">
        {children}
      </div>
    </div>
  )
}
