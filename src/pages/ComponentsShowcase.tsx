import { useState } from 'react'
import { InfoIcon, PlayIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Combobox } from '@/components/ui/combobox'
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Progress } from '@/components/ui/progress'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { Slider } from '@/components/ui/slider'
import { Spinner } from '@/components/ui/spinner'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { HighlightedCodeBlock } from '@/components/common/HighlightedCodeBlock'
import { MarkdownView } from '@/components/common/MarkdownView'
import { PageHeader } from '@/components/common/PageHeader'
import { SchemaFormRenderer } from '@/components/common/SchemaFormRenderer'
import { OVERLAY_POSITION_OPTIONS } from '@/config'
import { useAppSettings } from '@/context/app-settings'
import { useTaskProgress } from '@/context/task-progress'
import {
  DEMO_SCHEMA_INITIAL_VALUES,
  DEMO_SCHEMA_SECTIONS,
  SAMPLE_MARKDOWN,
} from '@/data/mock-data'
import { pageLoading } from '@/lib/page-loading'
import { cn } from '@/lib/utils'
import type { OverlayPosition } from '@/types'

const TOKEN_SWATCHES = [
  { name: 'background', label: '背景', className: 'bg-background text-foreground border' },
  { name: 'card', label: '卡片表面', className: 'bg-card text-card-foreground border' },
  { name: 'primary', label: '主色 (Neutral)', className: 'bg-primary text-primary-foreground' },
  { name: 'secondary', label: '次色 (Neutral)', className: 'bg-secondary text-secondary-foreground' },
  { name: 'accent', label: '强调底色', className: 'bg-accent text-accent-foreground' },
  { name: 'muted', label: '弱化底色', className: 'bg-muted text-muted-foreground' },
  { name: 'destructive', label: '危险', className: 'bg-destructive text-destructive-foreground' },
  { name: 'success', label: '成功', className: 'bg-success text-success-foreground' },
  { name: 'warning', label: '警告', className: 'bg-warning text-warning-foreground' },
  { name: 'info', label: '信息', className: 'bg-info text-info-foreground' },
  { name: 'loading-bar', label: '加载条', className: 'bg-loading-bar text-info-foreground' },
] as const

const CHART_SWATCHES = [
  { name: 'chart-1', className: 'bg-chart-1' },
  { name: 'chart-2', className: 'bg-chart-2' },
  { name: 'chart-3', className: 'bg-chart-3' },
  { name: 'chart-4', className: 'bg-chart-4' },
  { name: 'chart-5', className: 'bg-chart-5' },
] as const

const EXAMPLE_CODE = `import { Combobox } from '@/components/ui/combobox'
import { Field, FieldLabel } from '@/components/ui/field'

export function FilterField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <Field>
      <FieldLabel htmlFor="env">目标环境</FieldLabel>
      <Combobox
        id="env"
        value={value}
        onValueChange={onChange}
        options={[
          { value: 'prod', label: '生产环境' },
          { value: 'staging', label: '预发布环境' },
        ]}
      />
    </Field>
  )
}`

export function ComponentsShowcasePage() {
  const { settings, updateSettings } = useAppSettings()
  const { startDemoTask } = useTaskProgress()
  const [schemaValues, setSchemaValues] = useState<Record<string, unknown>>(
    DEMO_SCHEMA_INITIAL_VALUES,
  )
  const [comboValue, setComboValue] = useState('prod')
  const [toggleValue, setToggleValue] = useState('auto')
  const [sliderVal, setSliderVal] = useState<number[]>([64])
  const [sheetOpen, setSheetOpen] = useState(false)
  const [sheetSize, setSheetSize] = useState<'md' | 'lg' | 'xl'>('lg')
  const [radioVal, setRadioVal] = useState('balanced')

  const openSheet = (size: 'md' | 'lg' | 'xl') => {
    setSheetSize(size)
    setSheetOpen(true)
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="组件规范"
        description="集中预览模板内置的 OKLCH 语义令牌、表单模式、右侧抽屉与内容组件"
      />

      <Tabs defaultValue="tokens" className="flex flex-col gap-4">
        <TabsList>
          <TabsTrigger value="tokens">色彩与令牌</TabsTrigger>
          <TabsTrigger value="forms">表单与校验</TabsTrigger>
          <TabsTrigger value="overlays">弹层与反馈</TabsTrigger>
          <TabsTrigger value="content">内容与代码</TabsTrigger>
        </TabsList>

        <TabsContent value="tokens" className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">shadcn/ui Neutral 基础色板 + 语义提醒色</CardTitle>
              <CardDescription>
                严格遵循官方 shadcn/ui Neutral 中性黑白灰骨架，同时为成功、警告、信息、危险与顶部加载条保留醒目的语义色令牌。
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {TOKEN_SWATCHES.map((swatch) => (
                <div
                  key={swatch.name}
                  className={cn(
                    'flex h-24 flex-col justify-between rounded-lg p-3',
                    swatch.className,
                  )}
                >
                  <span className="text-sm font-medium">{swatch.label}</span>
                  <span className="font-mono text-xs opacity-85">--{swatch.name}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">图表色系（chart-1 ~ chart-5）</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-5">
              {CHART_SWATCHES.map((swatch) => (
                <div key={swatch.name} className="flex flex-col gap-1.5">
                  <div className={cn('h-12 rounded-lg', swatch.className)} />
                  <span className="font-mono text-xs text-muted-foreground">
                    --{swatch.name}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="forms" className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">标准表单控件与校验态</CardTitle>
              <CardDescription>
                演示 FieldGroup、InputGroup、Combobox、ToggleGroup、Slider 与 aria-invalid。
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="demo-combo">环境选择（Combobox）</FieldLabel>
                  <Combobox
                    id="demo-combo"
                    value={comboValue}
                    onValueChange={setComboValue}
                    options={[
                      { value: 'prod', label: '生产环境', description: '主站点在线流量' },
                      { value: 'staging', label: '预发布环境', description: '回归验证通道' },
                      { value: 'dev', label: '开发环境', description: '本地调试沙箱' },
                    ]}
                  />
                </Field>

                <Field data-invalid>
                  <FieldLabel htmlFor="demo-invalid">错误校验示例</FieldLabel>
                  <Input
                    id="demo-invalid"
                    aria-invalid
                    defaultValue="invalid-domain"
                  />
                  <FieldDescription>请输入合法的 https:// 域名地址。</FieldDescription>
                </Field>

                <Field>
                  <FieldLabel htmlFor="demo-addon">复合输入框（InputGroup）</FieldLabel>
                  <InputGroup>
                    <InputGroupInput id="demo-addon" defaultValue="https://console.example.com" />
                    <InputGroupAddon align="inline-end">
                      <InputGroupButton onClick={() => toast.info('已校验地址格式')}>
                        校验
                      </InputGroupButton>
                    </InputGroupAddon>
                  </InputGroup>
                </Field>

                <Field>
                  <FieldLabel>选项切换（ToggleGroup）</FieldLabel>
                  <ToggleGroup
                    type="single"
                    variant="outline"
                    value={toggleValue}
                    onValueChange={(v) => v && setToggleValue(v)}
                  >
                    <ToggleGroupItem value="auto">自动</ToggleGroupItem>
                    <ToggleGroupItem value="manual">手动</ToggleGroupItem>
                    <ToggleGroupItem value="paused">暂停</ToggleGroupItem>
                  </ToggleGroup>
                </Field>

                <Field>
                  <div className="flex items-center justify-between">
                    <FieldLabel htmlFor="demo-slider">采样比例</FieldLabel>
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">
                      {sliderVal[0]}%
                    </span>
                  </div>
                  <Slider
                    id="demo-slider"
                    min={0}
                    max={100}
                    step={1}
                    value={sliderVal}
                    onValueChange={setSliderVal}
                  />
                </Field>

                <FieldSet>
                  <FieldLegend>策略选项</FieldLegend>
                  <RadioGroup value={radioVal} onValueChange={setRadioVal}>
                    <Field orientation="horizontal" className="items-center gap-2">
                      <RadioGroupItem id="r-balanced" value="balanced" />
                      <FieldLabel htmlFor="r-balanced">均衡模式</FieldLabel>
                    </Field>
                    <Field orientation="horizontal" className="items-center gap-2">
                      <RadioGroupItem id="r-strict" value="strict" />
                      <FieldLabel htmlFor="r-strict">严格校验</FieldLabel>
                    </Field>
                  </RadioGroup>
                </FieldSet>

                <div className="flex flex-wrap items-center gap-6">
                  <Field orientation="horizontal" className="w-auto items-center gap-2">
                    <Checkbox id="demo-check" defaultChecked />
                    <FieldLabel htmlFor="demo-check">记住筛选</FieldLabel>
                  </Field>
                  <Field orientation="horizontal" className="w-auto items-center gap-2">
                    <Switch id="demo-switch" defaultChecked />
                    <FieldLabel htmlFor="demo-switch">自动保存</FieldLabel>
                  </Field>
                </div>
              </FieldGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">声明式表单（SchemaFormRenderer）</CardTitle>
              <CardDescription>
                通过 JSON Schema 描述自动生成分组标签表单，适合插件配置或动态设置页。
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <SchemaFormRenderer
                sections={DEMO_SCHEMA_SECTIONS}
                values={schemaValues}
                onChange={(name, val) =>
                  setSchemaValues((prev) => ({ ...prev, [name]: val }))
                }
              />
              <HighlightedCodeBlock
                title="当前表单状态"
                language="json"
                size="sm"
                wrap
                code={JSON.stringify(schemaValues, null, 2)}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="overlays" className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">右侧抽屉与二次确认</CardTitle>
              <CardDescription>
                统一使用右侧 Sheet（md / lg / xl）承载表单与详情，破坏性操作使用 AlertDialog。
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => openSheet('md')}>
                打开 Sheet (md)
              </Button>
              <Button variant="outline" onClick={() => openSheet('lg')}>
                打开 Sheet (lg)
              </Button>
              <Button variant="outline" onClick={() => openSheet('xl')}>
                打开 Sheet (xl)
              </Button>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive">破坏性确认 (AlertDialog)</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>确认重置示例配置？</AlertDialogTitle>
                    <AlertDialogDescription>
                      AlertDialog 仅用于不可逆或高风险操作确认。
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>取消</AlertDialogCancel>
                    <AlertDialogAction onClick={() => toast.success('已确认操作')}>
                      确认执行
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">通知、状态与任务进度</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => toast.success('操作已保存')}>
                  成功 Toast
                </Button>
                <Button size="sm" variant="secondary" onClick={() => toast.info('检测到新版本')}>
                  信息 Toast
                </Button>
                <Button size="sm" variant="outline" onClick={() => toast.warning('配额接近上限')}>
                  警告 Toast
                </Button>
                <Button size="sm" variant="destructive" onClick={() => toast.error('请求失败')}>
                  错误 Toast
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => startDemoTask('演示批处理任务', 6)}
                >
                  <PlayIcon data-icon="inline-start" />
                  启动进度卡片
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => pageLoading.pulse(900)}
                >
                  触发顶部加载条
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="demo-task-pos">进度卡片位置（页面内）</FieldLabel>
                  <Combobox
                    id="demo-task-pos"
                    searchable={false}
                    value={settings.taskCardPosition}
                    onValueChange={(v) =>
                      updateSettings({ taskCardPosition: v as OverlayPosition })
                    }
                    options={[...OVERLAY_POSITION_OPTIONS]}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="demo-toast-pos">Toast 位置（高于进度卡片）</FieldLabel>
                  <Combobox
                    id="demo-toast-pos"
                    searchable={false}
                    value={settings.toastPosition}
                    onValueChange={(v) =>
                      updateSettings({ toastPosition: v as OverlayPosition })
                    }
                    options={[...OVERLAY_POSITION_OPTIONS]}
                  />
                </Field>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Badge>Default</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="outline">Outline</Badge>
                <Badge variant="info">Info</Badge>
                <Badge variant="success">Success</Badge>
                <Badge variant="warning">Warning</Badge>
                <Badge variant="destructive">Destructive</Badge>
                <Button size="sm" disabled>
                  <Spinner data-icon="inline-start" />
                  加载中
                </Button>
              </div>

              <div className="flex flex-col gap-2">
                <Alert>
                  <InfoIcon />
                  <AlertTitle>默认提示 (default)</AlertTitle>
                  <AlertDescription>中性卡片样式，适合普通说明文本。</AlertDescription>
                </Alert>
                <Alert variant="info">
                  <InfoIcon />
                  <AlertTitle>信息提示 (info)</AlertTitle>
                  <AlertDescription>使用语义信息色突出引导与系统通知。</AlertDescription>
                </Alert>
                <Alert variant="success">
                  <InfoIcon />
                  <AlertTitle>成功提示 (success)</AlertTitle>
                  <AlertDescription>使用语义绿色标识完成或健康状态。</AlertDescription>
                </Alert>
                <Alert variant="warning">
                  <InfoIcon />
                  <AlertTitle>警告提示 (warning)</AlertTitle>
                  <AlertDescription>使用语义琥珀色提醒风险或临近阈值。</AlertDescription>
                </Alert>
                <Alert variant="destructive">
                  <InfoIcon />
                  <AlertTitle>危险提示 (destructive)</AlertTitle>
                  <AlertDescription>使用语义红色标识异常、错误或不可逆操作。</AlertDescription>
                </Alert>
              </div>

              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Progress value={68} />
              </div>

              <Empty className="border">
                <EmptyHeader>
                  <EmptyTitle>空状态示例</EmptyTitle>
                  <EmptyDescription>当前暂无可展示的数据记录。</EmptyDescription>
                </EmptyHeader>
              </Empty>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content" className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">MarkdownView 渲染</CardTitle>
            </CardHeader>
            <CardContent>
              <MarkdownView markdown={SAMPLE_MARKDOWN} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">HighlightedCodeBlock (Shiki)</CardTitle>
              <CardDescription>
                内置按需语言加载、行号显示与浅色/深色双主题高亮。
              </CardDescription>
            </CardHeader>
            <CardContent>
              <HighlightedCodeBlock
                title="FilterField.tsx"
                language="tsx"
                code={EXAMPLE_CODE}
                lineNumbers
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent size={sheetSize} className="flex flex-col">
          <SheetHeader>
            <SheetTitle>右侧抽屉规格：{sheetSize}</SheetTitle>
            <SheetDescription>
              支持 md（≈576px）、lg（≈704px）与 xl（≈832px）三种宽度规格。
            </SheetDescription>
          </SheetHeader>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
            <Alert>
              <InfoIcon />
              <AlertTitle>规范提示</AlertTitle>
              <AlertDescription>
                所有右侧抽屉保持 flex flex-col 结构：顶部 Header、中间滚动内容区、底部固定 Footer。
              </AlertDescription>
            </Alert>
          </div>
          <SheetFooter className="flex-row justify-end gap-2 border-t pt-3">
            <Button variant="outline" onClick={() => setSheetOpen(false)}>
              关闭
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  )
}
