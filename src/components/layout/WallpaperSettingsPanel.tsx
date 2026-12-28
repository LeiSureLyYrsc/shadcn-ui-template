import { useEffect, useRef, useState } from 'react'
import {
  ArrowDownIcon,
  ArrowUpIcon,
  EyeIcon,
  PlusIcon,
  RotateCcwIcon,
  Trash2Icon,
  UploadIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Slider } from '@/components/ui/slider'
import { Separator } from '@/components/ui/separator'
import { Spinner } from '@/components/ui/spinner'
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field'
import { Combobox } from '@/components/ui/combobox'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { WallpaperBackdrop } from '@/components/layout/WallpaperBackdrop'
import { DEFAULT_AUTH_WALLPAPERS } from '@/config'
import { useAppSettings } from '@/context/app-settings'
import { useI18n, type TranslateFn } from '@/i18n'
import { cn } from '@/lib/utils'
import type { AuthWallpapersConfig, WallpaperItem } from '@/types'

interface WallpaperSettingsPanelProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  embedded?: boolean
  onSave?: (config: AuthWallpapersConfig) => Promise<void> | void
  onUpload?: (file: File) => Promise<WallpaperItem>
  onReset?: () => Promise<AuthWallpapersConfig | void> | AuthWallpapersConfig | void
}

function sourceBadgeLabel(item: WallpaperItem, t: TranslateFn): string {
  if (item.builtin || item.source === 'builtin') return t('wp.sourceBuiltin')
  if (item.source === 'upload' || item.url.startsWith('data:') || item.url.startsWith('blob:')) {
    return t('wp.sourceUpload')
  }
  return t('wp.sourceUrl')
}

function readFileAsDataUrl(file: File, errMsg: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error(errMsg))
    reader.readAsDataURL(file)
  })
}

export function WallpaperSettingsPanel({
  open = true,
  onOpenChange,
  embedded = false,
  onSave,
  onUpload,
  onReset,
}: WallpaperSettingsPanelProps) {
  const { settings, updateWallpapers, resetWallpapers } = useAppSettings()
  const { t } = useI18n()
  const [config, setConfig] = useState<AuthWallpapersConfig>(settings.authWallpapers)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [previewIndex, setPreviewIndex] = useState(0)
  const [previewMode, setPreviewMode] = useState<'ltr' | 'radial'>('ltr')
  const [newUrl, setNewUrl] = useState('')
  const [newLabel, setNewLabel] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open || embedded) {
      setConfig(settings.authWallpapers)
      setPreviewIndex(0)
    }
  }, [open, embedded, settings.authWallpapers])

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    const remaining = Math.max(0, 20 - config.items.length)
    if (remaining === 0) {
      toast.error(t('wp.maxError'))
      return
    }
    setUploading(true)
    try {
      const added: WallpaperItem[] = []
      for (const file of Array.from(files).slice(0, remaining)) {
        if (onUpload) {
          const item = await onUpload(file)
          added.push(item)
          continue
        }
        let url = ''
        if (file.size <= 1_500_000) {
          url = await readFileAsDataUrl(file, t('wp.readFailed'))
        } else {
          url = URL.createObjectURL(file)
        }
        added.push({
          id: `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          url,
          label: file.name.replace(/\.[^.]+$/, '') || t('wp.localImage'),
          builtin: false,
          source: 'upload',
        })
      }
      const nextItems = [...config.items, ...added]
      setConfig((prev) => ({ ...prev, items: nextItems }))
      setPreviewIndex(nextItems.length - 1)
      toast.success(t('wp.addedToast', { count: added.length }))
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('wp.addFailed'))
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const handleAddUrl = (e: React.FormEvent) => {
    e.preventDefault()
    const url = newUrl.trim()
    if (!url || (!url.startsWith('/') && !url.startsWith('http://') && !url.startsWith('https://'))) {
      toast.error(t('wp.invalidUrl'))
      return
    }
    if (config.items.length >= 20) {
      toast.error(t('wp.maxError'))
      return
    }
    const item: WallpaperItem = {
      id: `url-${Date.now().toString(36)}`,
      url,
      label: newLabel.trim() || t('wp.customName', { index: config.items.length + 1 }),
      builtin: false,
      source: 'url',
    }
    const nextItems = [...config.items, item]
    setConfig((prev) => ({ ...prev, items: nextItems }))
    setPreviewIndex(nextItems.length - 1)
    setNewUrl('')
    setNewLabel('')
  }

  const moveItem = (index: number, delta: -1 | 1) => {
    const target = index + delta
    if (target < 0 || target >= config.items.length) return
    const next = [...config.items]
    const [picked] = next.splice(index, 1)
    next.splice(target, 0, picked)
    setConfig((prev) => ({ ...prev, items: next }))
    setPreviewIndex(target)
  }

  const removeItem = (index: number) => {
    if (config.items.length <= 1) {
      toast.error(t('wp.keepOne'))
      return
    }
    const next = config.items.filter((_, idx) => idx !== index)
    setConfig((prev) => ({ ...prev, items: next }))
    setPreviewIndex((prev) => Math.max(0, Math.min(prev, next.length - 1)))
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      if (onSave) {
        await onSave(config)
      }
      updateWallpapers(config)
      toast.success(t('wp.saved'))
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('wp.saveFailed'))
    } finally {
      setSaving(false)
    }
  }

  const handleReset = async () => {
    setSaving(true)
    try {
      if (onReset) {
        const res = await onReset()
        const next = res ?? DEFAULT_AUTH_WALLPAPERS
        setConfig(next)
        updateWallpapers(next)
      } else {
        setConfig(DEFAULT_AUTH_WALLPAPERS)
        resetWallpapers()
      }
      setPreviewIndex(0)
      toast.success(t('wp.restored'))
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('wp.resetFailed'))
    } finally {
      setSaving(false)
    }
  }

  const body = (
    <>
      <div
        className={
          embedded
            ? 'flex flex-col gap-5'
            : 'flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-4'
        }
      >
        {/* Live preview */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <ToggleGroup
              type="single"
              size="sm"
              variant="outline"
              value={previewMode}
              onValueChange={(v) => v && setPreviewMode(v as 'ltr' | 'radial')}
            >
              <ToggleGroupItem value="ltr">{t('wp.previewLtr')}</ToggleGroupItem>
              <ToggleGroupItem value="radial">{t('wp.previewRadial')}</ToggleGroupItem>
            </ToggleGroup>
            <span className="tabular-nums">{t('wp.blurLabel', { px: config.blurStrength })}</span>
          </div>
          <div className="relative aspect-video w-full overflow-hidden rounded-lg border">
            <WallpaperBackdrop
              config={config}
              activeIndexOverride={previewIndex}
              blurMode={previewMode}
              className="size-full"
            />
          </div>
        </div>

        <Separator />

        {/* Upload & URL add */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium tabular-nums">
              {t('wp.listCount', { count: config.items.length })}
            </span>
            <div className="flex items-center gap-2">
              <input
                ref={fileRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.gif,.avif"
                multiple
                className="hidden"
                onChange={(e) => void handleUploadFiles(e.target.files)}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={uploading || config.items.length >= 20}
                onClick={() => fileRef.current?.click()}
              >
                {uploading ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <UploadIcon data-icon="inline-start" />
                )}
                {t('wp.uploadBtn')}
              </Button>
            </div>
          </div>

          <form
            onSubmit={handleAddUrl}
            className="flex flex-col gap-2 rounded-lg border bg-muted/30 p-3"
          >
            <FieldGroup className="gap-2">
              <Field>
                <FieldLabel htmlFor="wp-url">{t('wp.addUrlLabel')}</FieldLabel>
                <Input
                  id="wp-url"
                  placeholder="https://example.com/wallpaper.jpg"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                />
              </Field>
              <div className="flex items-center gap-2">
                <Input
                  aria-label={t('wp.nameAria')}
                  placeholder={t('wp.namePlaceholder')}
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                />
                <Button type="submit" variant="secondary" size="sm" className="shrink-0">
                  <PlusIcon data-icon="inline-start" />
                  {t('common.add')}
                </Button>
              </div>
            </FieldGroup>
          </form>

          <div className="flex flex-col gap-2">
            {config.items.map((item, idx) => {
              const selected = idx === previewIndex
              return (
                <div
                  key={`${item.id}-${idx}`}
                  className={cn(
                    'flex items-center gap-3 rounded-lg border p-2 transition-colors',
                    selected ? 'border-primary/50 bg-accent/40' : 'border-border',
                  )}
                >
                  <img
                    src={item.url}
                    alt={item.label}
                    loading="lazy"
                    className="size-12 shrink-0 rounded-md object-cover"
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-medium">{item.label}</span>
                      <Badge variant="outline" className="shrink-0 text-[10px]">
                        {sourceBadgeLabel(item, t)}
                      </Badge>
                    </div>
                    <span className="truncate font-mono text-xs text-muted-foreground">
                      {item.url.startsWith('data:') ? t('wp.embeddedData') : item.url}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-0.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label={t('wp.previewItem')}
                      onClick={() => setPreviewIndex(idx)}
                    >
                      <EyeIcon />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label={t('wp.moveUp')}
                      disabled={idx === 0}
                      onClick={() => moveItem(idx, -1)}
                    >
                      <ArrowUpIcon />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label={t('wp.moveDown')}
                      disabled={idx === config.items.length - 1}
                      onClick={() => moveItem(idx, 1)}
                    >
                      <ArrowDownIcon />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label={t('wp.removeItem')}
                      disabled={config.items.length <= 1}
                      onClick={() => removeItem(idx)}
                    >
                      <Trash2Icon />
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <Separator />

        {/* Rotation & progressive blur settings */}
        <FieldGroup>
          <Field
            orientation="horizontal"
            className="items-center justify-between rounded-lg border p-3"
          >
            <div>
              <FieldLabel htmlFor="wp-rotation">{t('wp.rotation')}</FieldLabel>
              <FieldDescription>{t('wp.rotationDesc')}</FieldDescription>
            </div>
            <Switch
              id="wp-rotation"
              checked={config.rotationEnabled}
              onCheckedChange={(v) =>
                setConfig((prev) => ({ ...prev, rotationEnabled: v }))
              }
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="wp-interval">{t('wp.interval')}</FieldLabel>
              <Input
                id="wp-interval"
                type="number"
                min={3}
                max={300}
                value={config.intervalSeconds}
                onChange={(e) =>
                  setConfig((prev) => ({
                    ...prev,
                    intervalSeconds: Math.max(3, Math.min(300, Number(e.target.value || 8))),
                  }))
                }
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="wp-order">{t('wp.order')}</FieldLabel>
              <Combobox
                id="wp-order"
                searchable={false}
                value={config.order}
                onValueChange={(v) =>
                  setConfig((prev) => ({
                    ...prev,
                    order: v as 'sequential' | 'random',
                  }))
                }
                options={[
                  { value: 'sequential', label: t('wp.orderSequential') },
                  { value: 'random', label: t('wp.orderRandom') },
                ]}
              />
            </Field>
          </div>

          <Field>
            <div className="flex items-center justify-between">
              <FieldLabel htmlFor="wp-blur">{t('wp.blurStrength')}</FieldLabel>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                {config.blurStrength} px
              </span>
            </div>
            <Slider
              id="wp-blur"
              min={0}
              max={48}
              step={1}
              value={[config.blurStrength]}
              onValueChange={(vals) =>
                setConfig((prev) => ({ ...prev, blurStrength: vals[0] ?? 24 }))
              }
            />
            <FieldDescription>{t('wp.blurDesc')}</FieldDescription>
          </Field>
        </FieldGroup>
      </div>

      <div className="flex flex-row items-center justify-between gap-2 border-t pt-3">
        <Button
          type="button"
          variant="outline"
          disabled={saving}
          onClick={() => void handleReset()}
        >
          <RotateCcwIcon data-icon="inline-start" />
          {t('wp.restoreDefault')}
        </Button>
        <div className="flex items-center gap-2">
          {!embedded && (
            <Button type="button" variant="ghost" onClick={() => onOpenChange?.(false)}>
              {t('common.close')}
            </Button>
          )}
          <Button type="button" disabled={saving} onClick={() => void handleSave()}>
            {saving && <Spinner data-icon="inline-start" />}
            {t('wp.saveConfig')}
          </Button>
        </div>
      </div>
    </>
  )

  if (embedded) {
    return (
      <div className="flex flex-col gap-4">
        <div>
          <h2 className="text-base font-medium">{t('wp.title')}</h2>
          <p className="text-sm text-muted-foreground">{t('wp.desc')}</p>
        </div>
        {body}
      </div>
    )
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex flex-col">
        <SheetHeader>
          <SheetTitle>{t('wp.title')}</SheetTitle>
          <SheetDescription>{t('wp.desc')}</SheetDescription>
        </SheetHeader>
        {body}
      </SheetContent>
    </Sheet>
  )
}
