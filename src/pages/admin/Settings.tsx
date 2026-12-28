import { useState } from 'react'
import { BellRingIcon, PlusIcon, Trash2Icon } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Combobox } from '@/components/ui/combobox'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { HighlightedCodeBlock } from '@/components/common/HighlightedCodeBlock'
import { PageHeader } from '@/components/common/PageHeader'
import { SchemaFormRenderer } from '@/components/common/SchemaFormRenderer'
import { WallpaperSettingsPanel } from '@/components/layout/WallpaperSettingsPanel'
import { APP_CONFIG, OVERLAY_POSITION_OPTIONS } from '@/config'
import { useAppSettings } from '@/context/app-settings'
import {
  DEMO_SCHEMA_INITIAL_VALUES,
  DEMO_SCHEMA_SECTIONS,
  INITIAL_WEBHOOKS,
} from '@/data/mock-data'
import { formatDateTime } from '@/lib/format'
import type { OverlayPosition, WebhookItem } from '@/types'

export function SettingsPage() {
  const { settings, updateSettings } = useAppSettings()
  const [siteName, setSiteName] = useState(settings.siteName)
  const [siteSubtitle, setSiteSubtitle] = useState(settings.siteSubtitle)
  const [statusBadgeText, setStatusBadgeText] = useState(settings.statusBadgeText)
  const [allowRegistration, setAllowRegistration] = useState(settings.allowRegistration)
  const [taskCardPosition, setTaskCardPosition] = useState<OverlayPosition>(
    settings.taskCardPosition,
  )
  const [toastPosition, setToastPosition] = useState<OverlayPosition>(
    settings.toastPosition,
  )
  const [schemaValues, setSchemaValues] = useState<Record<string, unknown>>(
    DEMO_SCHEMA_INITIAL_VALUES,
  )

  const [webhooks, setWebhooks] = useState<WebhookItem[]>(INITIAL_WEBHOOKS)
  const [hookOpen, setHookOpen] = useState(false)
  const [hookForm, setHookForm] = useState({
    name: '',
    channel: 'feishu' as WebhookItem['channel'],
    url: '',
  })

  const saveGeneral = () => {
    updateSettings({
      siteName: siteName.trim() || APP_CONFIG.name,
      siteSubtitle: siteSubtitle.trim() || APP_CONFIG.subtitle,
      statusBadgeText: statusBadgeText.trim(),
      allowRegistration,
      taskCardPosition,
      toastPosition,
    })
    toast.success('站点设置已保存并立即生效')
  }

  const createHook = (e: React.FormEvent) => {
    e.preventDefault()
    if (!hookForm.name.trim() || !hookForm.url.trim()) return
    const created: WebhookItem = {
      id: `wh-${Date.now().toString(36)}`,
      name: hookForm.name.trim(),
      channel: hookForm.channel,
      url: hookForm.url.trim(),
      enabled: true,
      events: ['alert.error'],
      lastTriggeredAt: null,
    }
    setWebhooks((prev) => [...prev, created])
    setHookOpen(false)
    setHookForm({ name: '', channel: 'feishu', url: '' })
    toast.success('通知通道已添加')
  }

  const runtimeInfo = {
    mode: APP_CONFIG.authMode,
    react: '19.x',
    tailwind: '4.x',
    shadcnStyle: 'radix-nova',
    baseColor: 'neutral (shadcn/ui) + semantic status tokens',
    locale: APP_CONFIG.locale,
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="系统设置"
        description="实时自定义站点名称、登录页渐模糊壁纸、通知通道与运行环境诊断"
      />

      <Tabs defaultValue="general" className="flex flex-col gap-4">
        <TabsList>
          <TabsTrigger value="general">站点与常规</TabsTrigger>
          <TabsTrigger value="wallpaper">登录壁纸</TabsTrigger>
          <TabsTrigger value="alerts">通知与诊断</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">品牌与入口策略</CardTitle>
              <CardDescription>保存后实时更新侧边栏、顶栏面包屑与登录页。</CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="sys-name">站点名称</FieldLabel>
                    <Input
                      id="sys-name"
                      value={siteName}
                      onChange={(e) => setSiteName(e.target.value)}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="sys-badge">顶栏状态徽标</FieldLabel>
                    <Input
                      id="sys-badge"
                      value={statusBadgeText}
                      onChange={(e) => setStatusBadgeText(e.target.value)}
                      placeholder="留空则隐藏"
                    />
                  </Field>
                </div>
                <Field>
                  <FieldLabel htmlFor="sys-subtitle">站点副标题</FieldLabel>
                  <Input
                    id="sys-subtitle"
                    value={siteSubtitle}
                    onChange={(e) => setSiteSubtitle(e.target.value)}
                  />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="sys-task-pos">进度卡片位置</FieldLabel>
                    <Combobox
                      id="sys-task-pos"
                      searchable={false}
                      value={taskCardPosition}
                      onValueChange={(v) => setTaskCardPosition(v as OverlayPosition)}
                      options={[...OVERLAY_POSITION_OPTIONS]}
                    />
                    <FieldDescription>限定在页面内容区域内显示，支持左/中/右 × 上/下。</FieldDescription>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="sys-toast-pos">Toast 通知位置</FieldLabel>
                    <Combobox
                      id="sys-toast-pos"
                      searchable={false}
                      value={toastPosition}
                      onValueChange={(v) => setToastPosition(v as OverlayPosition)}
                      options={[...OVERLAY_POSITION_OPTIONS]}
                    />
                    <FieldDescription>Toast 覆盖层级始终高于进度卡片。</FieldDescription>
                  </Field>
                </div>
                <Field
                  orientation="horizontal"
                  className="items-center justify-between rounded-lg border p-3"
                >
                  <div>
                    <FieldLabel htmlFor="sys-reg">开放新用户注册</FieldLabel>
                    <FieldDescription>控制登录页是否显示「注册新用户」标签页。</FieldDescription>
                  </div>
                  <Switch
                    id="sys-reg"
                    checked={allowRegistration}
                    onCheckedChange={setAllowRegistration}
                  />
                </Field>
              </FieldGroup>
            </CardContent>
            <CardFooter className="border-t pt-4">
              <Button onClick={saveGeneral}>保存设置</Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">扩展配置（SchemaFormRenderer）</CardTitle>
              <CardDescription>可直接替换为你自己项目的 JSON 配置规范。</CardDescription>
            </CardHeader>
            <CardContent>
              <SchemaFormRenderer
                sections={DEMO_SCHEMA_SECTIONS}
                values={schemaValues}
                onChange={(name, val) =>
                  setSchemaValues((prev) => ({ ...prev, [name]: val }))
                }
              />
            </CardContent>
            <CardFooter className="border-t pt-4">
              <Button variant="outline" onClick={() => toast.success('扩展配置已保存（演示）')}>
                保存扩展配置
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="wallpaper">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">登录壁纸</CardTitle>
              <CardDescription>
                配置登录页与初始化页壁纸，保存后可从左下角用户菜单点击「预览登录页」查看效果。
              </CardDescription>
            </CardHeader>
            <CardContent>
              <WallpaperSettingsPanel embedded />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alerts" className="flex flex-col gap-4">
          <Card>
            <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base">Webhook 通知通道</CardTitle>
                <CardDescription>支持飞书、企业微信、Slack 与通用签名回调。</CardDescription>
              </div>
              <Button size="sm" onClick={() => setHookOpen(true)}>
                <PlusIcon data-icon="inline-start" />
                新增通道
              </Button>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>名称</TableHead>
                    <TableHead>通道</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>最近触发</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {webhooks.map((w) => (
                    <TableRow key={w.id}>
                      <TableCell className="font-medium">{w.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{w.channel}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={w.enabled ? 'success' : 'outline'}>
                          {w.enabled ? '启用' : '停用'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground tabular-nums">
                        {formatDateTime(w.lastTriggeredAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => toast.success(`已向「${w.name}」发送测试通知（演示）`)}
                          >
                            <BellRingIcon data-icon="inline-start" />
                            测试
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label="删除通道"
                            onClick={() => {
                              setWebhooks((prev) => prev.filter((item) => item.id !== w.id))
                              toast.success('已移除通道')
                            }}
                          >
                            <Trash2Icon />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">运行时诊断</CardTitle>
            </CardHeader>
            <CardContent>
              <HighlightedCodeBlock
                language="json"
                size="sm"
                wrap
                code={JSON.stringify(runtimeInfo, null, 2)}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Sheet open={hookOpen} onOpenChange={setHookOpen}>
        <SheetContent size="md" className="flex flex-col">
          <SheetHeader>
            <SheetTitle>添加通知 Webhook</SheetTitle>
            <SheetDescription>配置通道名称、类型与目标回调地址。</SheetDescription>
          </SheetHeader>
          <form onSubmit={createHook} className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="hook-name">名称</FieldLabel>
                  <Input
                    id="hook-name"
                    value={hookForm.name}
                    onChange={(e) => setHookForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="例如：运维告警群"
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="hook-channel">通道类型</FieldLabel>
                  <Combobox
                    id="hook-channel"
                    searchable={false}
                    value={hookForm.channel}
                    onValueChange={(v) =>
                      setHookForm((p) => ({ ...p, channel: v as WebhookItem['channel'] }))
                    }
                    options={[
                      { value: 'feishu', label: '飞书机器人' },
                      { value: 'wecom', label: '企业微信' },
                      { value: 'slack', label: 'Slack Webhook' },
                      { value: 'generic', label: '通用 Webhook (HMAC)' },
                    ]}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="hook-url">Webhook URL</FieldLabel>
                  <Input
                    id="hook-url"
                    value={hookForm.url}
                    onChange={(e) => setHookForm((p) => ({ ...p, url: e.target.value }))}
                    placeholder="https://..."
                    required
                  />
                </Field>
              </FieldGroup>
            </div>
            <SheetFooter className="flex-row justify-end gap-2 border-t pt-3">
              <Button type="button" variant="outline" onClick={() => setHookOpen(false)}>
                取消
              </Button>
              <Button type="submit">保存</Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  )
}
