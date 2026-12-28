import { useMemo, useState } from 'react'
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
import { DetailSections } from '@/components/common/DetailSections'
import { HighlightedCodeBlock } from '@/components/common/HighlightedCodeBlock'
import { PageHeader } from '@/components/common/PageHeader'
import { INITIAL_LOGS } from '@/data/mock-data'
import { formatDateTime } from '@/lib/format'
import { pageLoading } from '@/lib/page-loading'
import type { ActivityLogItem } from '@/types'

const LEVEL_META: Record<
  ActivityLogItem['level'],
  { label: string; variant: 'info' | 'warning' | 'destructive' }
> = {
  info: { label: '信息', variant: 'info' },
  warning: { label: '警告', variant: 'warning' },
  error: { label: '错误', variant: 'destructive' },
}

export function ActivityLogsPage() {
  const [logs] = useState<ActivityLogItem[]>(INITIAL_LOGS)
  const [search, setSearch] = useState('')
  const [levelFilter, setLevelFilter] = useState('all')
  const [moduleFilter, setModuleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selected, setSelected] = useState<ActivityLogItem | null>(null)

  const moduleOptions = useMemo(() => {
    const unique = Array.from(new Set(logs.map((l) => l.module)))
    return [
      { value: 'all', label: '全部模块' },
      ...unique.map((m) => ({ value: m, label: m })),
    ]
  }, [logs])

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
        title="操作日志"
        description="按级别、模块与状态多维检索，点击任意行在右侧抽屉查看结构化详情与 JSON 载荷"
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              pageLoading.pulse(320)
              toast.success('日志视图已刷新')
            }}
          >
            <RefreshCwIcon data-icon="inline-start" />
            刷新
          </Button>
        }
      />

      <Card>
        <CardHeader className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-base tabular-nums">
              审计记录 ({filtered.length})
            </CardTitle>
            <ToggleGroup
              type="single"
              variant="outline"
              size="sm"
              value={statusFilter}
              onValueChange={(v) => v && setStatusFilter(v)}
            >
              <ToggleGroupItem value="all">全部</ToggleGroupItem>
              <ToggleGroupItem value="ok">成功</ToggleGroupItem>
              <ToggleGroupItem value="error">异常</ToggleGroupItem>
            </ToggleGroup>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <InputGroup className="w-full sm:w-64">
              <InputGroupAddon align="inline-start">
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput
                placeholder="搜索请求 ID、操作者、消息..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </InputGroup>
            <Combobox
              value={levelFilter}
              searchable={false}
              onValueChange={setLevelFilter}
              className="w-36"
              options={[
                { value: 'all', label: '全部级别' },
                { value: 'info', label: '信息' },
                { value: 'warning', label: '警告' },
                { value: 'error', label: '错误' },
              ]}
            />
            <Combobox
              value={moduleFilter}
              onValueChange={setModuleFilter}
              className="w-40"
              options={moduleOptions}
            />
          </div>
        </CardHeader>
        <CardContent>
          {filtered.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyTitle>暂无匹配日志</EmptyTitle>
                <EmptyDescription>请尝试调整筛选条件。</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>时间</TableHead>
                    <TableHead>级别</TableHead>
                    <TableHead>模块 / 动作</TableHead>
                    <TableHead>操作者</TableHead>
                    <TableHead>消息</TableHead>
                    <TableHead className="text-right">耗时</TableHead>
                    <TableHead>IP</TableHead>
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
                          {formatDateTime(item.createdAt)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={meta.variant}>{meta.label}</Badge>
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
        </CardContent>
      </Card>

      <Sheet open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent size="lg" className="flex flex-col">
          <SheetHeader>
            <SheetTitle>日志详情 · {selected?.requestId}</SheetTitle>
            <SheetDescription>{selected?.message}</SheetDescription>
          </SheetHeader>
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 py-2">
            {selected && (
              <>
                <DetailSections
                  sections={[
                    {
                      id: 'meta',
                      title: '请求元信息',
                      kind: 'kv_grid',
                      data: {
                        请求ID: selected.requestId,
                        时间: formatDateTime(selected.createdAt),
                        操作者: selected.actor,
                        模块: selected.module,
                        动作: selected.action,
                        级别: LEVEL_META[selected.level].label,
                        耗时: `${selected.durationMs} ms`,
                        客户端IP: selected.clientIp,
                      },
                    },
                  ]}
                />
                <HighlightedCodeBlock
                  title="结构化载荷 (JSON)"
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
