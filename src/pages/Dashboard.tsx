import { useEffect, useRef, useState } from 'react'
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import {
  ActivityIcon,
  CoinsIcon,
  GaugeIcon,
  PlayIcon,
  RefreshCwIcon,
  ServerIcon,
} from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { LoadingOverlay } from '@/components/common/LoadingOverlay'
import { HighlightedCodeBlock } from '@/components/common/HighlightedCodeBlock'
import { SmoothHeightBox } from '@/components/layout/SmoothHeightBox'
import { DASHBOARD_SNAPSHOTS } from '@/data/mock-data'
import { useTaskProgress } from '@/context/task-progress'
import { useHashTab } from '@/hooks/use-hash-tab'
import { useI18n } from '@/i18n'
import { formatCompact, formatCurrency, formatPercent } from '@/lib/format'
import { pageLoading } from '@/lib/page-loading'

const TS_SNIPPET = `import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { ActivityIcon } from 'lucide-react'

export function ExamplePage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="业务模块" description="复用模板标准布局与语义令牌" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="请求总量" value={128430} icon={ActivityIcon} subtitle="成功率 99.6%" />
      </div>
    </div>
  )
}`

const CSS_SNIPPET = `:root {
  --primary: oklch(0.54 0.19 258);
  --success: oklch(0.6 0.16 155);
  --warning: oklch(0.76 0.15 75);
  --info: oklch(0.58 0.16 235);
  --radius: 0.625rem;
}`

const CLI_SNIPPET = `# 添加新的 shadcn/ui 官方组件（radix-nova）
pnpm dlx shadcn@latest add accordion calendar

# 运行构建与静态规范审计
pnpm run build
pnpm run audit:ui`

const QUICK_START_TABS = ['page', 'theme', 'cli'] as const

export function DashboardPage() {
  const { startDemoTask } = useTaskProgress()
  const { t } = useI18n()
  const [quickStartTab, setQuickStartTab] = useHashTab(QUICK_START_TABS, 'page')
  const [period, setPeriod] = useState<'24' | '168' | '720'>('24')
  const [loading, setLoading] = useState(false)
  const timerRef = useRef<number | null>(null)

  const loadingActiveRef = useRef(false)

  const snapshot = DASHBOARD_SNAPSHOTS[period]
  const chartConfig = {
    requests: { label: t('dashboard.seriesRequests'), color: 'var(--chart-1)' },
    throughput: { label: t('dashboard.seriesThroughput'), color: 'var(--chart-2)' },
  } satisfies ChartConfig

  const refresh = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    if (!loadingActiveRef.current) {
      loadingActiveRef.current = true
      pageLoading.start()
    }
    setLoading(true)
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      setLoading(false)
      if (loadingActiveRef.current) {
        loadingActiveRef.current = false
        pageLoading.done()
      }
    }, 360)
  }

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
      if (loadingActiveRef.current) {
        loadingActiveRef.current = false
        pageLoading.done()
      }
    }
  }, [])

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('nav.dashboard')}
        actions={
          <>
            <ToggleGroup
              type="single"
              value={period}
              onValueChange={(v) => {
                if (v === '24' || v === '168' || v === '720') {
                  setPeriod(v)
                  refresh()
                }
              }}
              variant="outline"
              size="sm"
            >
              <ToggleGroupItem value="24">24H</ToggleGroupItem>
              <ToggleGroupItem value="168">7D</ToggleGroupItem>
              <ToggleGroupItem value="720">30D</ToggleGroupItem>
            </ToggleGroup>
            <Button
              variant="outline"
              size="sm"
              onClick={() => startDemoTask(t('dashboard.demoTaskTitle'), 6)}
            >
              <PlayIcon data-icon="inline-start" />
              {t('dashboard.runDemoTask')}
            </Button>
            <Button variant="outline" size="sm" onClick={refresh}>
              <RefreshCwIcon data-icon="inline-start" />
              {t('common.refresh')}
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title={t('dashboard.kpiRequests')}
          icon={ActivityIcon}
          value={snapshot.kpis.requests}
          loading={loading}
          subtitle={t('dashboard.kpiSuccessRate', {
            rate: formatPercent(snapshot.kpis.successRate),
          })}
        />
        <StatCard
          title={t('dashboard.kpiRevenue')}
          icon={CoinsIcon}
          value={snapshot.kpis.revenueUsd}
          format={(n) => formatCurrency(n)}
          loading={loading}
          subtitle={t('dashboard.kpiActiveUsers', {
            count: formatCompact(snapshot.kpis.activeUsers),
          })}
        />
        <StatCard
          title={t('dashboard.kpiLatency')}
          icon={GaugeIcon}
          value={snapshot.kpis.avgLatencyMs}
          format={(n) => `${Math.round(n)} ms`}
          loading={loading}
          subtitle={t('dashboard.kpiCacheHit', {
            rate: formatPercent(snapshot.kpis.cacheHitRate),
          })}
        />
        <StatCard
          title={t('dashboard.kpiHealth')}
          icon={ServerIcon}
          valueText={`${snapshot.kpis.healthyNodes} / ${snapshot.kpis.totalNodes}`}
          loading={loading}
          subtitle={t('dashboard.kpiHealthSub')}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t('dashboard.trendTitle')}</CardTitle>
            <CardDescription>{t('dashboard.trendDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <LoadingOverlay
              loading={loading}
              hasData
              label={t('common.refreshingData')}
            >
              <ChartContainer config={chartConfig} className="h-64 w-full">
                <AreaChart data={snapshot.trend}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="time" tickLine={false} axisLine={false} tickMargin={8} />
                  <YAxis tickLine={false} axisLine={false} width={44} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    type="monotone"
                    dataKey="requests"
                    stroke="var(--color-requests)"
                    fill="var(--color-requests)"
                    fillOpacity={0.18}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ChartContainer>
            </LoadingOverlay>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('dashboard.topTitle')}</CardTitle>
            <CardDescription>{t('dashboard.topDesc')}</CardDescription>
          </CardHeader>
          <CardContent>
            <LoadingOverlay
              loading={loading}
              hasData
              label={t('common.refreshingData')}
            >
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('dashboard.colName')}</TableHead>
                    <TableHead className="text-right">{t('dashboard.colRequests')}</TableHead>
                    <TableHead className="text-right">{t('common.status')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {snapshot.topItems.map((item) => (
                    <TableRow key={item.name}>
                      <TableCell>
                        <div className="flex min-w-0 flex-col">
                          <span className="max-w-36 truncate font-mono text-xs">{item.name}</span>
                          <span className="text-xs text-muted-foreground">{item.workspace}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatCompact(item.requests)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant={item.status === 'healthy' ? 'success' : 'warning'}>
                          {item.status === 'healthy' ? t('status.healthy') : t('status.warning')}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </LoadingOverlay>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>{t('dashboard.quickStartTitle')}</CardTitle>
              <CardDescription>{t('dashboard.quickStartDesc')}</CardDescription>
            </div>
            <Badge variant="secondary">Tailwind v4 + Shiki</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={quickStartTab} onValueChange={setQuickStartTab} className="flex flex-col gap-3">
            <TabsList>
              <TabsTrigger value="page">{t('dashboard.tabPage')}</TabsTrigger>
              <TabsTrigger value="theme">{t('dashboard.tabTheme')}</TabsTrigger>
              <TabsTrigger value="cli">{t('dashboard.tabCli')}</TabsTrigger>
            </TabsList>
            <SmoothHeightBox clipPadding={false}>
              <TabsContent value="page">
                <HighlightedCodeBlock
                  title="ExamplePage.tsx"
                  language="tsx"
                  code={TS_SNIPPET}
                  wrap
                />
              </TabsContent>
              <TabsContent value="theme">
                <HighlightedCodeBlock
                  title="src/index.css"
                  language="css"
                  code={CSS_SNIPPET}
                  wrap
                />
              </TabsContent>
              <TabsContent value="cli">
                <HighlightedCodeBlock
                  title="Terminal"
                  language="bash"
                  code={CLI_SNIPPET}
                  wrap
                />
              </TabsContent>
            </SmoothHeightBox>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
