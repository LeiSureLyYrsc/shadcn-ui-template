import { useCallback } from 'react'
import { flushSync } from 'react-dom'
import { useNavigate, type NavigateOptions, type To } from 'react-router-dom'

interface ViewTransitionOptions {
  rootClass?: string
  onFinished?: () => void
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function runViewTransition(
  update: () => void,
  options?: ViewTransitionOptions,
): void {
  const doc = typeof document !== 'undefined' ? document : null
  const startVT = doc?.startViewTransition

  if (!doc || typeof startVT !== 'function' || prefersReducedMotion()) {
    update()
    options?.onFinished?.()
    return
  }

  const root = doc.documentElement
  if (options?.rootClass) {
    root.classList.add(options.rootClass)
  }

  try {
    const transition = startVT.call(doc, () => {
      flushSync(update)
    })
    transition.finished
      .catch(() => undefined)
      .finally(() => {
        if (options?.rootClass) {
          root.classList.remove(options.rootClass)
        }
        options?.onFinished?.()
      })
  } catch {
    if (options?.rootClass) {
      root.classList.remove(options.rootClass)
    }
    update()
    options?.onFinished?.()
  }
}

export function useTransitionNavigate() {
  const navigate = useNavigate()

  return useCallback(
    (to: To, options?: NavigateOptions) => {
      navigate(to, options)
      requestAnimationFrame(() => {
        document
          .querySelector<HTMLElement>('[data-page-focus]')
          ?.focus({ preventScroll: true })
      })
    },
    [navigate],
  )
}
