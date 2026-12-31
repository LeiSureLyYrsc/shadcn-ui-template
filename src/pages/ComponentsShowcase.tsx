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
import { LoadingOverlay } from '@/components/common/LoadingOverlay'
import { MarkdownView } from '@/components/common/MarkdownView'
import { PageHeader } from '@/components/common/PageHeader'
import { SchemaFormRenderer } from '@/components/common/SchemaFormRenderer'
import { OVERLAY_POSITION_OPTIONS } from '@/config'
import { useAppSettings } from '@/context/app-settings'
import { useTaskProgress } from '@/context/task-progress'
import { useHashTab } from '@/hooks/use-hash-tab'
import { useI18n } from '@/i18n'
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
  { name: 'surface-selected', label: '选中强调底色', className: 'bg-surface-selected text-surface-selected-foreground border' },
  { name: 'muted', label: '弱化底色', className: 'bg-muted text-muted-foreground' },
  { name: 'destructive', label: '危险', className: 'bg-destructive text-destructive-foreground' },
  { name: 'success', label: '成功', className: 'bg-success text-success-foreground' },
  { name: 'warning', label: '警告', className: 'bg-warning text-warning-foreground' },
  { name: 'info', label: '信息', className: 'bg-info text-info-foreground' },
  { name: 'loading-bar', label: '加载条', className: 'bg-loading-bar text-background' },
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

const COMPONENT_TABS = ['tokens', 'forms', 'overlays', 'content'] as const

export function ComponentsShowcasePage() {
  const { settings, updateSettings } = useAppSettings()
  const { startDemoTask } = useTaskProgress()
  const { t } = useI18n()
  const [activeTab, setActiveTab] = useHashTab(COMPONENT_TABS, 'tokens')
  const [schemaValues, setSchemaValues] = useState<Record<string, unknown>>(
    DEMO_SCHEMA_INITIAL_VALUES,
  )
  const [comboValue, setComboValue] = useState('prod')
  const [toggleValue, setToggleValue] = useState('auto')
  const [sliderVal, setSliderVal] = useState<number[]>([64])
  const [sheetOpen, setSheetOpen] = useState(false)
  const [sheetSize, setSheetSize] = useState<'md' | 'lg' | 'xl'>('lg')
  const [radioVal, setRadioVal] = useState('balanced')
  const [overlayDemoState, setOverlayDemoState] = useState<'idle' | 'initial' | 'refresh'>('idle')

  const openSheet = (size: 'md' | 'lg' | 'xl') => {
    setSheetSize(size)
    setSheetOpen(true)
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('nav.components')} />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col gap-4">
        <TabsList>
          <TabsTrigger value="tokens">{t('comp.tabTokens')}</TabsTrigger>
          <TabsTrigger value="forms">{t('comp.tabForms')}</TabsTrigger>
          <TabsTrigger value="overlays">{t('comp.tabOverlays')}</TabsTrigger>
          <TabsTrigger value="content">{t('comp.tabContent')}</TabsTrigger>
        </TabsList>

        <TabsContent value="tokens" className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('comp.tokensTitle')}</CardTitle>
              <CardDescription>{t('comp.tokensDesc')}</CardDescription>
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
              <CardTitle className="text-base">{t('comp.chartsTitle')}</CardTitle>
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
              <CardTitle className="text-base">{t('comp.formsTitle')}</CardTitle>
              <CardDescription>{t('comp.formsDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="demo-combo">{t('comp.comboLabel')}</FieldLabel>
                  <Combobox
                    id="demo-combo"
                    value={comboValue}
                    onValueChange={setComboValue}
                    options={[
                      { value: 'prod', label: t('comp.envProd'), description: t('comp.envProdDesc') },
                      { value: 'staging', label: t('comp.envStaging'), description: t('comp.envStagingDesc') },
                      { value: 'dev', label: t('comp.envDev'), description: t('comp.envDevDesc') },
                    ]}
                  />
                </Field>

                <Field data-invalid>
                  <FieldLabel htmlFor="demo-invalid">{t('comp.invalidLabel')}</FieldLabel>
                  <Input
                    id="demo-invalid"
                    aria-invalid
                    defaultValue="invalid-domain"
                  />
                  <FieldDescription>{t('comp.invalidDesc')}</FieldDescription>
                </Field>

                <Field>
                  <FieldLabel htmlFor="demo-addon">{t('comp.addonLabel')}</FieldLabel>
                  <InputGroup>
                    <InputGroupInput id="demo-addon" defaultValue="https://console.example.com" />
                    <InputGroupAddon align="inline-end">
                      <InputGroupButton onClick={() => toast.info(t('comp.validateToast'))}>
                        {t('comp.validateBtn')}
                      </InputGroupButton>
                    </InputGroupAddon>
                  </InputGroup>
                </Field>

                <Field>
                  <FieldLabel>{t('comp.toggleLabel')}</FieldLabel>
                  <ToggleGroup
                    type="single"
                    variant="outline"
                    value={toggleValue}
                    onValueChange={(v) => v && setToggleValue(v)}
                  >
                    <ToggleGroupItem value="auto">{t('comp.toggleAuto')}</ToggleGroupItem>
                    <ToggleGroupItem value="manual">{t('comp.toggleManual')}</ToggleGroupItem>
                    <ToggleGroupItem value="paused">{t('comp.togglePaused')}</ToggleGroupItem>
                  </ToggleGroup>
                </Field>

                <Field>
                  <div className="flex items-center justify-between">
                    <FieldLabel htmlFor="demo-slider">{t('comp.sliderLabel')}</FieldLabel>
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
                  <FieldLegend>{t('comp.radioLegend')}</FieldLegend>
                  <RadioGroup value={radioVal} onValueChange={setRadioVal}>
                    <Field orientation="horizontal" className="items-center gap-2">
                      <RadioGroupItem id="r-balanced" value="balanced" />
                      <FieldLabel htmlFor="r-balanced">{t('comp.radioBalanced')}</FieldLabel>
                    </Field>
                    <Field orientation="horizontal" className="items-center gap-2">
                      <RadioGroupItem id="r-strict" value="strict" />
                      <FieldLabel htmlFor="r-strict">{t('comp.radioStrict')}</FieldLabel>
                    </Field>
                  </RadioGroup>
                </FieldSet>

                <div className="flex flex-wrap items-center gap-6">
                  <Field orientation="horizontal" className="w-auto items-center gap-2">
                    <Checkbox id="demo-check" defaultChecked />
                    <FieldLabel htmlFor="demo-check">{t('comp.checkRemember')}</FieldLabel>
                  </Field>
                  <Field orientation="horizontal" className="w-auto items-center gap-2">
                    <Switch id="demo-switch" defaultChecked />
                    <FieldLabel htmlFor="demo-switch">{t('comp.switchAutoSave')}</FieldLabel>
                  </Field>
                </div>
              </FieldGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('comp.schemaTitle')}</CardTitle>
              <CardDescription>{t('comp.schemaDesc')}</CardDescription>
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
                title={t('comp.schemaStateTitle')}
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
              <CardTitle className="text-base">{t('comp.sheetCardTitle')}</CardTitle>
              <CardDescription>{t('comp.sheetCardDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => openSheet('md')}>
                {t('comp.openSheet', { size: 'md' })}
              </Button>
              <Button variant="outline" onClick={() => openSheet('lg')}>
                {t('comp.openSheet', { size: 'lg' })}
              </Button>
              <Button variant="outline" onClick={() => openSheet('xl')}>
                {t('comp.openSheet', { size: 'xl' })}
              </Button>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive">{t('comp.alertTrigger')}</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>{t('comp.alertTitle')}</AlertDialogTitle>
                    <AlertDialogDescription>{t('comp.alertDesc')}</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                    <AlertDialogAction onClick={() => toast.success(t('comp.alertConfirmed'))}>
                      {t('comp.alertConfirm')}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('comp.feedbackTitle')}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                <Button size="sm" onClick={() => toast.success(t('comp.toastSuccessMsg'))}>
                  {t('comp.toastSuccess')}
                </Button>
                <Button size="sm" variant="secondary" onClick={() => toast.info(t('comp.toastInfoMsg'))}>
                  {t('comp.toastInfo')}
                </Button>
                <Button size="sm" variant="outline" onClick={() => toast.warning(t('comp.toastWarningMsg'))}>
                  {t('comp.toastWarning')}
                </Button>
                <Button size="sm" variant="destructive" onClick={() => toast.error(t('comp.toastErrorMsg'))}>
                  {t('comp.toastError')}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => startDemoTask(t('comp.demoTaskTitle'), 6)}
                >
                  <PlayIcon data-icon="inline-start" />
                  {t('comp.startTaskToast')}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => pageLoading.pulse(900)}
                >
                  {t('comp.triggerLoadingBar')}
                </Button>
              </div>

              <Field>
                <FieldLabel htmlFor="demo-toast-pos">{t('comp.toastPosLabel')}</FieldLabel>
                <Combobox
                  id="demo-toast-pos"
                  searchable={false}
                  value={settings.toastPosition}
                  onValueChange={(v) =>
                    updateSettings({ toastPosition: v as OverlayPosition })
                  }
                  options={OVERLAY_POSITION_OPTIONS.map((opt) => ({
                    value: opt.value,
                    label: t(opt.labelKey),
                  }))}
                />
              </Field>

              <div className="flex flex-wrap items-center gap-2">
                <Badge>Default</Badge>
                <Badge variant="secondary">Secondary</Badge>
                <Badge variant="outline">Outline</Badge>
                <Badge variant="info">Info</Badge>
                <Badge variant="success">Success</Badge>
                <Badge variant="warning">Warning</Badge>
                <Badge variant="destructive">Destructive</Badge>
                <Badge variant="secondary">{t('comp.badgeLongDemo')}</Badge>
                <Button size="sm" disabled>
                  <Spinner data-icon="inline-start" />
                  {t('common.loading')}
                </Button>
              </div>

              <div className="flex flex-col gap-2">
                <Alert>
                  <InfoIcon />
                  <AlertTitle>{t('comp.alertDefaultTitle')}</AlertTitle>
                  <AlertDescription>{t('comp.alertDefaultDesc')}</AlertDescription>
                </Alert>
                <Alert variant="info">
                  <InfoIcon />
                  <AlertTitle>{t('comp.alertInfoTitle')}</AlertTitle>
                  <AlertDescription>{t('comp.alertInfoDesc')}</AlertDescription>
                </Alert>
                <Alert variant="success">
                  <InfoIcon />
                  <AlertTitle>{t('comp.alertSuccessTitle')}</AlertTitle>
                  <AlertDescription>{t('comp.alertSuccessDesc')}</AlertDescription>
                </Alert>
                <Alert variant="warning">
                  <InfoIcon />
                  <AlertTitle>{t('comp.alertWarningTitle')}</AlertTitle>
                  <AlertDescription>{t('comp.alertWarningDesc')}</AlertDescription>
                </Alert>
                <Alert variant="destructive">
                  <InfoIcon />
                  <AlertTitle>{t('comp.alertDestructiveTitle')}</AlertTitle>
                  <AlertDescription>{t('comp.alertDestructiveDesc')}</AlertDescription>
                </Alert>
              </div>

              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Progress value={68} />
              </div>

              <Empty className="border">
                <EmptyHeader>
                  <EmptyTitle>{t('comp.emptyTitle')}</EmptyTitle>
                  <EmptyDescription>{t('comp.emptyDesc')}</EmptyDescription>
                </EmptyHeader>
              </Empty>

              <div className="flex flex-col gap-3 rounded-lg border p-3.5">
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-medium">{t('comp.loadingOverlayTitle')}</span>
                  <span className="text-xs text-muted-foreground">
                    {t('comp.loadingOverlayDesc')}
                  </span>
                </div>
                <ToggleGroup
                  type="single"
                  variant="outline"
                  size="sm"
                  value={overlayDemoState}
                  onValueChange={(v) =>
                    v && setOverlayDemoState(v as 'idle' | 'initial' | 'refresh')
                  }
                >
                  <ToggleGroupItem value="idle">{t('comp.loadingIdleBtn')}</ToggleGroupItem>
                  <ToggleGroupItem value="initial">
                    {t('comp.loadingInitialBtn')}
                  </ToggleGroupItem>
                  <ToggleGroupItem value="refresh">
                    {t('comp.loadingRefreshBtn')}
                  </ToggleGroupItem>
                </ToggleGroup>
                <LoadingOverlay
                  loading={overlayDemoState !== 'idle'}
                  hasData={overlayDemoState === 'refresh'}
                  minHeightClassName="min-h-28"
                  className="rounded-lg border bg-muted/20 p-3"
                >
                  <div className="flex flex-col gap-2 text-sm">
                    <div className="flex items-center justify-between rounded-md border bg-card px-3 py-2">
                      <span>{t('comp.loadingSampleRow1')}</span>
                      <Badge variant="success">{t('status.healthy')}</Badge>
                    </div>
                    <div className="flex items-center justify-between rounded-md border bg-card px-3 py-2">
                      <span>{t('comp.loadingSampleRow2')}</span>
                      <Badge variant="info">{t('status.active')}</Badge>
                    </div>
                  </div>
                </LoadingOverlay>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content" className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('comp.markdownTitle')}</CardTitle>
            </CardHeader>
            <CardContent>
              <MarkdownView markdown={SAMPLE_MARKDOWN} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('comp.codeTitle')}</CardTitle>
              <CardDescription>{t('comp.codeDesc')}</CardDescription>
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
            <SheetTitle>{t('comp.sheetTitle', { size: sheetSize })}</SheetTitle>
            <SheetDescription>{t('comp.sheetDesc')}</SheetDescription>
          </SheetHeader>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
            <Alert>
              <InfoIcon />
              <AlertTitle>{t('comp.sheetTipTitle')}</AlertTitle>
              <AlertDescription>{t('comp.sheetTipDesc')}</AlertDescription>
            </Alert>
          </div>
          <SheetFooter className="flex-row justify-end gap-2 border-t pt-3">
            <Button variant="outline" onClick={() => setSheetOpen(false)}>
              {t('common.close')}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  )
}
