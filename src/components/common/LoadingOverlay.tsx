import type { ReactNode } from 'react'
import { Spinner } from '@/components/ui/spinner'
import { useI18n } from '@/i18n'
import { cn } from '@/lib/utils'

interface LoadingOverlayProps {
  loading: boolean
  hasData?: boolean
  label?: string
  minHeightClassName?: string
  className?: string
  children: ReactNode
}

export function LoadingOverlay({
  loading,
  hasData = false,
  label,
  minHeightClassName = 'min-h-48',
  className,
  children,
}: LoadingOverlayProps) {
  const { t } = useI18n()
  const resolvedLabel =
    label ?? (hasData ? t('common.refreshingData') : t('common.loadingData'))

  if (loading && !hasData) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className={cn(
          'flex w-full flex-col items-center justify-center gap-2.5 rounded-lg text-sm text-muted-foreground',
          minHeightClassName,
          className,
        )}
      >
        <Spinner className="size-5 text-foreground/70" />
        <span>{resolvedLabel}</span>
      </div>
    )
  }

  if (loading && hasData) {
    return (
      <div aria-busy="true" className={cn('relative', className)}>
        <div className="pointer-events-none select-none opacity-60 transition-opacity duration-150">
          {children}
        </div>
        <div
          role="status"
          aria-live="polite"
          className="absolute inset-0 z-10 flex items-center justify-center rounded-lg bg-background/55 backdrop-blur-[2px]"
        >
          <div className="inline-flex items-center gap-2 rounded-full border bg-popover/95 px-3.5 py-1.5 text-xs font-medium text-popover-foreground shadow-sm">
            <Spinner className="size-3.5" />
            <span>{resolvedLabel}</span>
          </div>
        </div>
      </div>
    )
  }

  return <div className={cn('relative', className)}>{children}</div>
}
