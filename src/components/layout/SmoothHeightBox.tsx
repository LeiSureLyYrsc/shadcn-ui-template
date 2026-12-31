import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { cn } from '@/lib/utils'

interface SmoothHeightBoxProps {
  children: ReactNode
  className?: string
  /**
   * Adds -m-2 / p-2 clearance so focus rings are never clipped while animating.
   * Disable for full-bleed cards, tables, or tab content.
   */
  clipPadding?: boolean
  /**
   * When provided, JS height interpolation runs only when this key changes
   * (disabling ResizeObserver so internal CSS grid/height transitions animate
   * cleanly without fighting the wrapper).
   */
  transitionKey?: string
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Smoothly animates vertical height changes as inner content grows or shrinks,
 * releasing height back to `auto` and clearing overflow once settled.
 */
export function SmoothHeightBox({
  children,
  className,
  clipPadding = true,
  transitionKey,
}: SmoothHeightBoxProps) {
  const outerRef = useRef<HTMLDivElement | null>(null)
  const innerRef = useRef<HTMLDivElement | null>(null)
  const lastHeightRef = useRef<number | null>(null)
  const lastWidthRef = useRef<number | null>(null)
  const prevKeyRef = useRef<string | undefined>(transitionKey)
  const settleTimerRef = useRef<number | null>(null)
  const rafRef = useRef<number | null>(null)
  const [animating, setAnimating] = useState(false)

  const clearTimers = () => {
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current)
      settleTimerRef.current = null
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }

  const releaseHeight = () => {
    clearTimers()
    const outer = outerRef.current
    if (outer) {
      outer.style.height = ''
    }
    setAnimating(false)
  }

  const animateHeightChange = (nextHeight: number, nextWidth: number) => {
    const outer = outerRef.current
    if (!outer) return

    const prevHeight = lastHeightRef.current
    const prevWidth = lastWidthRef.current

    lastHeightRef.current = nextHeight
    lastWidthRef.current = nextWidth

    if (prevHeight === null || prevWidth === null) {
      return
    }

    // Horizontal resize: snap immediately without animating vertical height
    if (Math.abs(nextWidth - prevWidth) > 1 || prefersReducedMotion()) {
      releaseHeight()
      return
    }

    const delta = Math.abs(nextHeight - prevHeight)
    if (delta < 1) {
      return
    }

    const fromHeight = outer.getBoundingClientRect().height || prevHeight
    clearTimers()

    outer.style.height = `${fromHeight}px`
    setAnimating(true)

    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null
      const el = outerRef.current
      if (!el) return
      // Force reflow so the browser interpolates cleanly from fromHeight
      void el.offsetHeight
      el.style.height = `${nextHeight}px`

      settleTimerRef.current = window.setTimeout(() => {
        settleTimerRef.current = null
        releaseHeight()
      }, 360)
    })
  }

  useLayoutEffect(() => {
    const inner = innerRef.current
    if (!inner) return

    if (transitionKey !== undefined) {
      const nextHeight = inner.offsetHeight
      const nextWidth = inner.offsetWidth
      if (prevKeyRef.current !== transitionKey) {
        prevKeyRef.current = transitionKey
        animateHeightChange(nextHeight, nextWidth)
      } else {
        lastHeightRef.current = nextHeight
        lastWidthRef.current = nextWidth
      }
      return
    }

    animateHeightChange(inner.offsetHeight, inner.offsetWidth)
  })

  useEffect(() => {
    if (transitionKey !== undefined) return
    const inner = innerRef.current
    if (!inner || typeof ResizeObserver === 'undefined') return

    const observer = new ResizeObserver(() => {
      animateHeightChange(inner.offsetHeight, inner.offsetWidth)
    })
    observer.observe(inner)
    return () => {
      clearTimers()
      observer.disconnect()
    }
  }, [transitionKey])

  useEffect(() => {
    return () => clearTimers()
  }, [])

  return (
    <div
      ref={outerRef}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && e.propertyName === 'height') {
          releaseHeight()
        }
      }}
      className={cn(
        clipPadding && '-m-2',
        animating &&
          'overflow-hidden transition-[height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
        className,
      )}
    >
      <div ref={innerRef} className={cn(clipPadding && 'p-2')}>
        {children}
      </div>
    </div>
  )
}
