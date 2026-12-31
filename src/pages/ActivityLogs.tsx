import { useEffect, useMemo, useRef, useState } from 'react'
import { RefreshCwIcon, SearchIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Combobox } from '@/components/ui/combobox'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Spinner } from '@/components/ui/spinner'
import { DetailSections } from '@/components/common/DetailSections'
import { HighlightedCodeBlock } from '@/components/common/HighlightedCodeBlock'
import { LoadingOverlay } from '@/components/common/LoadingOverlay'
import { PageHeader } from '@/components/common/PageHeader'
import { SmoothHeightBox } from '@/components/layout/SmoothHeightBox'
import { INITIAL_LOGS } from '@/data/mock-data'
import { useI18n } from '@/i18n'
import { formatDateTime } from '@/lib/format'
import { pageLoading } from '@/lib/page-loading'
import type { ActivityLogItem } from '@/types'

const LEVEL_META: Record<
  ActivityLogItem['level'],
  { labelKey: 'level.info' | 'level.warning' | 'level.error'; variant: 'info' | 'warning' | 'destructive' }
> = {
  info: { labelKey: 'level.info', variant: 'info' },
  warning: { labelKey: 'level.warning', variant: 'warning' },
  error: { labelKey: 'level.error', variant: 'destructive' },
}

export function ActivityLogsPage() {
  const { locale, t } = useI18n()
  const [logs] = useState<ActivityLogItem[]>(INITIAL_LOGS)
  const [search, setSearch] = useState('')
  const [levelFilter, setLevelFilter] = useState('all')
  const [moduleFilter, setModuleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selected, setSelected] = useState<ActivityLogItem | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const refreshTimerRef = useRef<number | null>(null)
  const loadingActiveRef = useRef(false)

  useEffect(() => {
    return () => {
      if (refreshTimerRef.current !== null) {
        window.clearTimeout(refreshTimerRef.current)
      }
      if (loadingActiveRef.current) {
        loadingActiveRef.current = false
        pageLoading.done()
      }
    }
  }, [])

  const handleRefresh = () => {
    if (refreshTimerRef.current !== null) {
      window.clearTimeout(refreshTimerRef.current)
    }
    if (!loadingActiveRef.current) {
      loadingActiveRef.current = true
      pageLoading.start()
    }
    setRefreshing(true)
    refreshTimerRef.current = window.setTimeout(() => {
      refreshTimerRef.current = null
      setRefreshing(false)
      if (loadingActiveRef.current) {
        loadingActiveRef.current = false
        pageLoading.done()
      }
      toast.success(t('logs.refreshed'))
    }, 450)
  }

  const moduleOptions = useMemo(() => {
    const unique = Array.from(new Set(logs.map((l) => l.module)))
    return [
      { value: 'all', label: t('logs.allModules') },
      ...unique.map((m) => ({ value: m, label: m })),
    ]
  }, [logs, t])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return logs.filter((item) => {
      if (levelFilter !== 'all' && item.level !== levelFilter) return false
      if (moduleFilter !== 'all' && item.module !== moduleFilter) return false
      if (statusFilter !== 'all' && item.status !== statusFilter) return false
      if (q) {
        const hay = `${item.requestId} ${item.actor} ${item.module} ${item.action} ${item.message}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [logs, search, levelFilter, moduleFilter, statusFilter])

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('nav.logs')}
        actions={
          <Button
            variant="outline"
            size="sm"
            disabled={refreshing}
            onClick={handleRefresh}
          >
            {refreshing ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <RefreshCwIcon data-icon="inline-start" />
            )}
            {t('common.refresh')}
          </Button>
        }
      />

      <Card>
        <CardHeader className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-base tabular-nums">
              {t('logs.listTitle', { count: filtered.length })}
            </CardTitle>
            <ToggleGroup
              type="single"
              variant="outline"
              size="sm"
              value={statusFilter}
              onValueChange={(v) => v && setStatusFilter(v)}
            >
              <ToggleGroupItem value="all">{t('common.all')}</ToggleGroupItem>
              <ToggleGroupItem value="ok">{t('status.ok')}</ToggleGroupItem>
              <ToggleGroupItem value="error">{t('status.error')}</ToggleGroupItem>
            </ToggleGroup>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <InputGroup className="w-full sm:w-64">
              <InputGroupAddon align="inline-start">
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput
                placeholder={t('logs.searchPlaceholder')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </InputGroup>
            <Combobox
              value={levelFilter}
              searchable={false}
              active={levelFilter !== 'all'}
              onValueChange={setLevelFilter}
              className="w-36"
              options={[
                { value: 'all', label: t('logs.allLevels') },
                { value: 'info', label: t('level.info') },
                { value: 'warning', label: t('level.warning') },
                { value: 'error', label: t('level.error') },
              ]}
            />
            <Combobox
              value={moduleFilter}
              active={moduleFilter !== 'all'}
              onValueChange={setModuleFilter}
              className="w-40"
              options={moduleOptions}
            />
          </div>
        </CardHeader>
        <CardContent>
          <SmoothHeightBox clipPadding={false}>
            <LoadingOverlay
              loading={refreshing}
              hasData={filtered.length > 0}
              label={t('common.refreshingData')}
            >
              {filtered.length === 0 ? (
                <Empty>
                  <EmptyHeader>
                    <EmptyTitle>{t('logs.emptyTitle')}</EmptyTitle>
                    <EmptyDescription>{t('logs.emptyDesc')}</EmptyDescription>
                  </EmptyHeader>
                </Empty>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t('logs.colTime')}</TableHead>
                        <TableHead>{t('logs.colLevel')}</TableHead>
                        <TableHead>{t('logs.colModule')}</TableHead>
                        <TableHead>{t('logs.colActor')}</TableHead>
                        <TableHead>{t('logs.colMessage')}</TableHead>
                        <TableHead className="text-right">{t('logs.colDuration')}</TableHead>
                        <TableHead>{t('logs.colIp')}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filtered.map((item) => {
                        const meta = LEVEL_META[item.level]
                        return (
                          <TableRow
                            key={item.id}
                            className="cursor-pointer"
                            onClick={() => setSelected(item)}
                          >
                            <TableCell className="text-xs text-muted-foreground tabular-nums">
                              {formatDateTime(item.createdAt, locale)}
                            </TableCell>
                            <TableCell>
                              <Badge variant={meta.variant}>{t(meta.labelKey)}</Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col">
                                <span className="font-mono text-xs">{item.action}</span>
                                <span className="text-xs text-muted-foreground">{item.module}</span>
                              </div>
                            </TableCell>
                            <TableCell className="font-mono text-xs">{item.actor}</TableCell>
                            <TableCell className="max-w-72 truncate text-sm">
                              {item.message}
                            </TableCell>
                            <TableCell className="text-right font-mono text-xs tabular-nums">
                              {item.durationMs} ms
                            </TableCell>
                            <TableCell className="font-mono text-xs text-muted-foreground">
                              {item.clientIp}
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </LoadingOverlay>
          </SmoothHeightBox>
        </CardContent>
      </Card>

      <Sheet open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent size="lg" className="flex flex-col">
          <SheetHeader>
            <SheetTitle>{t('logs.detailTitle', { id: selected?.requestId ?? '' })}</SheetTitle>
            <SheetDescription>{selected?.message}</SheetDescription>
          </SheetHeader>
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-2">
            {selected && (
              <>
                <DetailSections
                  sections={[
                    {
                      id: 'meta',
                      title: t('logs.sectionMeta'),
                      kind: 'kv_grid',
                      data: {
                        [t('logs.metaRequestId')]: selected.requestId,
                        [t('logs.metaTime')]: formatDateTime(selected.createdAt, locale),
                        [t('logs.metaActor')]: selected.actor,
                        [t('logs.metaModule')]: selected.module,
                        [t('logs.metaAction')]: selected.action,
                        [t('logs.metaLevel')]: t(LEVEL_META[selected.level].labelKey),
                        [t('logs.metaDuration')]: `${selected.durationMs} ms`,
                        [t('logs.metaIp')]: selected.clientIp,
                      },
                    },
                  ]}
                />
                <HighlightedCodeBlock
                  title={t('logs.payloadTitle')}
                  language="json"
                  code={JSON.stringify(selected.detail, null, 2)}
                  size="sm"
                  lineNumbers
                  wrap
                />
              </>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
