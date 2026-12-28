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
import { useHashTab } from '@/hooks/use-hash-tab'
import {
  DEMO_SCHEMA_INITIAL_VALUES,
  DEMO_SCHEMA_SECTIONS,
  INITIAL_WEBHOOKS,
} from '@/data/mock-data'
import { SUPPORTED_LOCALES, useI18n } from '@/i18n'
import { formatDateTime } from '@/lib/format'
import type { Locale, OverlayPosition, WebhookItem } from '@/types'

const SETTINGS_TABS = ['general', 'wallpaper', 'notice'] as const

export function SettingsPage() {
  const { settings, updateSettings } = useAppSettings()
  const { locale, setLocale, t } = useI18n()
  const [activeTab, setActiveTab] = useHashTab(SETTINGS_TABS, 'general', {
    aliases: { alerts: 'notice' },
  })
  const [siteName, setSiteName] = useState(settings.siteName)
  const [allowRegistration, setAllowRegistration] = useState(settings.allowRegistration)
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
      allowRegistration,
      toastPosition,
    })
    toast.success(t('settings.savedToast'))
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
    toast.success(t('settings.addedHookToast'))
  }

  const runtimeInfo = {
    mode: APP_CONFIG.authMode,
    react: '19.x',
    tailwind: '4.x',
    shadcnStyle: 'radix-nova',
    baseColor: 'neutral (shadcn/ui) + semantic status tokens',
    locale,
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={t('nav.settings')} />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col gap-4">
        <TabsList>
          <TabsTrigger value="general">{t('settings.tabGeneral')}</TabsTrigger>
          <TabsTrigger value="wallpaper">{t('settings.tabWallpaper')}</TabsTrigger>
          <TabsTrigger value="notice">{t('settings.tabAlerts')}</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('settings.brandTitle')}</CardTitle>
              <CardDescription>{t('settings.brandDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <FieldGroup>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="sys-name">{t('settings.siteName')}</FieldLabel>
                    <Input
                      id="sys-name"
                      value={siteName}
                      onChange={(e) => setSiteName(e.target.value)}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="sys-locale">{t('lang.label')}</FieldLabel>
                    <Combobox
                      id="sys-locale"
                      searchable={false}
                      value={locale}
                      onValueChange={(v) => setLocale(v as Locale)}
                      options={SUPPORTED_LOCALES.map((item) => ({
                        value: item.value,
                        label: item.label,
                      }))}
                    />
                  </Field>
                </div>

                <Field>
                  <FieldLabel htmlFor="sys-toast-pos">{t('settings.toastPosLabel')}</FieldLabel>
                  <Combobox
                    id="sys-toast-pos"
                    searchable={false}
                    value={toastPosition}
                    onValueChange={(v) => setToastPosition(v as OverlayPosition)}
                    options={OVERLAY_POSITION_OPTIONS.map((opt) => ({
                      value: opt.value,
                      label: t(opt.labelKey),
                    }))}
                  />
                  <FieldDescription>{t('settings.toastPosDesc')}</FieldDescription>
                </Field>

                <Field
                  orientation="horizontal"
                  className="items-center justify-between rounded-lg border p-3"
                >
                  <div>
                    <FieldLabel htmlFor="sys-reg">{t('settings.allowReg')}</FieldLabel>
                    <FieldDescription>{t('settings.allowRegDesc')}</FieldDescription>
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
              <Button onClick={saveGeneral}>{t('settings.saveBtn')}</Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('settings.extTitle')}</CardTitle>
              <CardDescription>{t('settings.extDesc')}</CardDescription>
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
              <Button
                variant="outline"
                onClick={() => toast.success(t('settings.savedExtToast'))}
              >
                {t('settings.saveExtBtn')}
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="wallpaper">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('settings.wallpaperCardTitle')}</CardTitle>
              <CardDescription>{t('settings.wallpaperCardDesc')}</CardDescription>
            </CardHeader>
            <CardContent>
              <WallpaperSettingsPanel embedded />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notice" className="flex flex-col gap-4">
          <Card>
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base">{t('settings.webhookTitle')}</CardTitle>
                <CardDescription>{t('settings.webhookDesc')}</CardDescription>
              </div>
              <Button size="sm" onClick={() => setHookOpen(true)}>
                <PlusIcon data-icon="inline-start" />
                {t('settings.addHook')}
              </Button>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('settings.hookName')}</TableHead>
                    <TableHead>{t('settings.colChannel')}</TableHead>
                    <TableHead>{t('common.status')}</TableHead>
                    <TableHead>{t('settings.colLastTriggered')}</TableHead>
                    <TableHead className="text-right">{t('common.actions')}</TableHead>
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
                          {w.enabled ? t('common.enabled') : t('common.disabled')}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground tabular-nums">
                        {formatDateTime(w.lastTriggeredAt, locale)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              toast.success(t('settings.testHookToast', { name: w.name }))
                            }
                          >
                            <BellRingIcon data-icon="inline-start" />
                            {t('common.test')}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={t('settings.removeHookAria')}
                            onClick={() => {
                              setWebhooks((prev) => prev.filter((item) => item.id !== w.id))
                              toast.success(t('settings.removedHookToast'))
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
              <CardTitle className="text-base">{t('settings.runtimeTitle')}</CardTitle>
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
            <SheetTitle>{t('settings.hookSheetTitle')}</SheetTitle>
            <SheetDescription>{t('settings.hookSheetDesc')}</SheetDescription>
          </SheetHeader>
          <form onSubmit={createHook} className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="hook-name">{t('settings.hookName')}</FieldLabel>
                  <Input
                    id="hook-name"
                    value={hookForm.name}
                    onChange={(e) => setHookForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder={t('settings.hookNamePlaceholder')}
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="hook-channel">{t('settings.hookChannel')}</FieldLabel>
                  <Combobox
                    id="hook-channel"
                    searchable={false}
                    value={hookForm.channel}
                    onValueChange={(v) =>
                      setHookForm((p) => ({ ...p, channel: v as WebhookItem['channel'] }))
                    }
                    options={[
                      { value: 'feishu', label: t('settings.channelFeishu') },
                      { value: 'wecom', label: t('settings.channelWecom') },
                      { value: 'slack', label: t('settings.channelSlack') },
                      { value: 'generic', label: t('settings.channelGeneric') },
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
                {t('common.cancel')}
              </Button>
              <Button type="submit">{t('common.save')}</Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>
    </div>
  )
}
