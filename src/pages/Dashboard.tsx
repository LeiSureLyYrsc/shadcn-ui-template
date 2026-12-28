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
import { HighlightedCodeBlock } from '@/components/common/HighlightedCodeBlock'
import { DASHBOARD_SNAPSHOTS } from '@/data/mock-data'
import { useTaskProgress } from '@/context/task-progress'
import { formatCompact, formatCurrency, formatPercent } from '@/lib/format'
import { pageLoading } from '@/lib/page-loading'

const CHART_CONFIG = {
  requests: { label: '请求数', color: 'var(--chart-1)' },
  throughput: { label: '吞吐量', color: 'var(--chart-2)' },
} satisfies ChartConfig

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

export function DashboardPage() {
  const { startDemoTask } = useTaskProgress()
  const [period, setPeriod] = useState<'24' | '168' | '720'>('24')
  const [loading, setLoading] = useState(false)
  const timerRef = useRef<number | null>(null)

  const loadingActiveRef = useRef(false)

  const snapshot = DASHBOARD_SNAPSHOTS[period]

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
        title="概览仪表盘"
        description="基于 React 19、Tailwind CSS v4 与 shadcn/ui（radix-nova）的可复用控制台模板"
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
              onClick={() => startDemoTask('同步示例统计快照', 6)}
            >
              <PlayIcon data-icon="inline-start" />
              运行示例任务
            </Button>
            <Button variant="outline" size="sm" onClick={refresh}>
              <RefreshCwIcon data-icon="inline-start" />
              刷新
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="请求总量"
          icon={ActivityIcon}
          value={snapshot.kpis.requests}
          loading={loading}
          subtitle={`成功率 ${formatPercent(snapshot.kpis.successRate)}`}
        />
        <StatCard
          title="统计金额"
          icon={CoinsIcon}
          value={snapshot.kpis.revenueUsd}
          format={(n) => formatCurrency(n)}
          loading={loading}
          subtitle={`活跃用户 ${formatCompact(snapshot.kpis.activeUsers)}`}
        />
        <StatCard
          title="平均延迟"
          icon={GaugeIcon}
          value={snapshot.kpis.avgLatencyMs}
          format={(n) => `${Math.round(n)} ms`}
          loading={loading}
          subtitle={`缓存命中 ${formatPercent(snapshot.kpis.cacheHitRate)}`}
        />
        <StatCard
          title="节点健康度"
          icon={ServerIcon}
          valueText={`${snapshot.kpis.healthyNodes} / ${snapshot.kpis.totalNodes}`}
          loading={loading}
          subtitle="所有核心服务运行稳定"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>访问趋势</CardTitle>
            <CardDescription>按时间窗口聚合的示例请求量曲线</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={CHART_CONFIG} className="h-64 w-full">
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
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>热门模块排行</CardTitle>
            <CardDescription>当前窗口调用最多的示例资源</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>名称</TableHead>
                  <TableHead className="text-right">请求</TableHead>
                  <TableHead className="text-right">状态</TableHead>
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
                        {item.status === 'healthy' ? '正常' : '波动'}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>快速接入与定制</CardTitle>
              <CardDescription>
                修改配置文件与主题令牌即可迅速扩展为任意业务控制台
              </CardDescription>
            </div>
            <Badge variant="secondary">Tailwind v4 + Shiki</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="page" className="flex flex-col gap-3">
            <TabsList>
              <TabsTrigger value="page">页面组合示例</TabsTrigger>
              <TabsTrigger value="theme">OKLCH 语义令牌</TabsTrigger>
              <TabsTrigger value="cli">常用 CLI</TabsTrigger>
            </TabsList>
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
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
