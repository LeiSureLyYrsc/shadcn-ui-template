import { useEffect, useEffectEvent, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  EyeIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  Trash2Icon,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Combobox } from '@/components/ui/combobox'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Progress } from '@/components/ui/progress'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Spinner } from '@/components/ui/spinner'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { DetailSections } from '@/components/common/DetailSections'
import { PageHeader } from '@/components/common/PageHeader'
import { SmoothHeightBox } from '@/components/layout/SmoothHeightBox'
import { useAppSettings } from '@/context/app-settings'
import { INITIAL_RECORDS } from '@/data/mock-data'
import { useI18n, type TranslateFn } from '@/i18n'
import { formatDateTime } from '@/lib/format'
import { pageLoading } from '@/lib/page-loading'
import type { DetailSection, RecordItem } from '@/types'

const CATEGORY_KEYS: Record<RecordItem['category'], 'category.service' | 'category.pipeline' | 'category.dataset'> = {
  service: 'category.service',
  pipeline: 'category.pipeline',
  dataset: 'category.dataset',
}

const STATUS_META: Record<
  RecordItem['status'],
  { labelKey: 'status.active' | 'status.paused' | 'status.archived'; variant: 'success' | 'warning' | 'destructive' }
> = {
  active: { labelKey: 'status.active', variant: 'success' },
  paused: { labelKey: 'status.paused', variant: 'warning' },
  archived: { labelKey: 'status.archived', variant: 'destructive' },
}

interface RecordFormState {
  name: string
  code: string
  workspaceId: string
  category: RecordItem['category']
  owner: string
  description: string
  tagsText: string
}

function buildDetailSections(
  record: RecordItem,
  workspaceName: string,
  locale: string,
  t: TranslateFn,
): DetailSection[] {
  return [
    ...(record.usage >= 80
      ? [
          {
            id: 'usage-alert',
            title: t('records.alertTitle'),
            kind: 'alert' as const,
            data: {
              title: t('records.alertSubTitle'),
              message: t('records.alertMsg', { usage: record.usage }),
              variant: 'destructive',
            },
          },
        ]
      : []),
    {
      id: 'basic',
      title: t('records.sectionBasic'),
      kind: 'kv_grid',
      data: {
        [t('records.fieldCode')]: record.code,
        [t('records.fieldWorkspace')]: workspaceName,
        [t('records.fieldCategory')]: t(CATEGORY_KEYS[record.category]),
        [t('records.fieldOwner')]: record.owner,
        [t('common.status')]: t(STATUS_META[record.status].labelKey),
        [t('records.colUpdatedAt')]: formatDateTime(record.updatedAt, locale),
        ...record.metadata,
      },
    },
    {
      id: 'quota',
      title: t('records.sectionQuota'),
      kind: 'progress_bars',
      data: [
        {
          key: 'capacity',
          label: t('records.quotaRemaining'),
          remaining: Math.max(0, record.limit - record.usage),
          total: record.limit,
          active: record.status === 'active',
        },
      ],
    },
    {
      id: 'tags',
      title: t('records.sectionTags'),
      kind: 'badge_list',
      data: record.tags.length > 0 ? record.tags : [t('records.untagged')],
    },
  ]
}

export function RecordsPage() {
  const { workspaces } = useAppSettings()
  const { locale, t } = useI18n()
  const [searchParams, setSearchParams] = useSearchParams()
  const workspaceFromUrl = searchParams.get('workspace') || 'all'

  const [records, setRecords] = useState<RecordItem[]>(INITIAL_RECORDS)
  const [search, setSearch] = useState('')
  const [workspaceFilter, setWorkspaceFilter] = useState(workspaceFromUrl)
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [toggleTimers, setToggleTimers] = useState(() => new Map<string, number>())

  const [detailTarget, setDetailTarget] = useState<RecordItem | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [editingRecord, setEditingRecord] = useState<RecordItem | null>(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState<RecordFormState>({
    name: '',
    code: '',
    workspaceId: workspaces[0]?.id || 'core-platform',
    category: 'service',
    owner: 'admin',
    description: '',
    tagsText: '',
  })

  const [deleteTarget, setDeleteTarget] = useState<RecordItem | null>(null)

  useEffect(() => {
    setWorkspaceFilter(workspaceFromUrl)
  }, [workspaceFromUrl])

  const clearToggleTimers = useEffectEvent(() => {
    toggleTimers.forEach((timer) => window.clearTimeout(timer))
  })

  useEffect(() => {
    return () => clearToggleTimers()
  }, [])

  const workspaceMap = useMemo(
    () => new Map(workspaces.map((ws) => [ws.id, ws.name])),
    [workspaces],
  )

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return records.filter((item) => {
      if (workspaceFilter !== 'all' && item.workspaceId !== workspaceFilter) return false
      if (statusFilter !== 'all' && item.status !== statusFilter) return false
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false
      if (q) {
        const hay = `${item.name} ${item.code} ${item.owner} ${item.tags.join(' ')}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [records, search, workspaceFilter, statusFilter, categoryFilter])

  const resetFilters = () => {
    setSearch('')
    setWorkspaceFilter('all')
    setStatusFilter('all')
    setCategoryFilter('all')
    if (searchParams.has('workspace')) {
      setSearchParams({})
    }
  }

  const removeToggle = (id: string) => {
    setToggleTimers((prev) => {
      const next = new Map(prev)
      next.delete(id)
      return next
    })
  }

  const handleToggleStatus = (item: RecordItem) => {
    if (item.status === 'archived' || toggleTimers.has(item.id)) return
    pageLoading.pulse(320)
    const nextStatus: RecordItem['status'] = item.status === 'active' ? 'paused' : 'active'
    const timer = window.setTimeout(() => {
      setRecords((prev) =>
        prev.map((row) =>
          row.id === item.id
            ? { ...row, status: nextStatus, updatedAt: new Date().toISOString() }
            : row,
        ),
      )
      removeToggle(item.id)
      toast.success(
        t('records.toggledToast', {
          name: item.name,
          state:
            nextStatus === 'active'
              ? t('records.stateActive')
              : t('records.statePaused'),
        }),
      )
    }, 320)
    setToggleTimers((prev) => new Map(prev).set(item.id, timer))
  }

  const openCreate = () => {
    setEditingRecord(null)
    setForm({
      name: '',
      code: '',
      workspaceId:
        workspaceFilter !== 'all' ? workspaceFilter : workspaces[0]?.id || 'core-platform',
      category: 'service',
      owner: 'admin',
      description: '',
      tagsText: 'demo',
    })
    setEditOpen(true)
  }

  const openEdit = (item: RecordItem) => {
    setEditingRecord(item)
    setForm({
      name: item.name,
      code: item.code,
      workspaceId: item.workspaceId,
      category: item.category,
      owner: item.owner,
      description: item.description,
      tagsText: item.tags.join(', '),
    })
    setEditOpen(true)
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim() || !form.code.trim()) return
    setSaving(true)
    pageLoading.pulse(280)
    const tags = form.tagsText
      .split(/[,，]+/)
      .map((s) => s.trim())
      .filter(Boolean)
    window.setTimeout(() => {
      if (editingRecord) {
        setRecords((prev) =>
          prev.map((row) =>
            row.id === editingRecord.id
              ? {
                  ...row,
                  name: form.name.trim(),
                  code: form.code.trim(),
                  workspaceId: form.workspaceId,
                  category: form.category,
                  owner: form.owner.trim() || 'admin',
                  description: form.description.trim(),
                  tags,
                  updatedAt: new Date().toISOString(),
                }
              : row,
          ),
        )
        toast.success(t('records.updatedToast', { name: form.name.trim() }))
      } else {
        const created: RecordItem = {
          id: `rec-${Date.now().toString(36)}`,
          name: form.name.trim(),
          code: form.code.trim(),
          workspaceId: form.workspaceId,
          category: form.category,
          status: 'active',
          owner: form.owner.trim() || 'admin',
          usage: Math.floor(Math.random() * 40) + 10,
          limit: 100,
          tags,
          updatedAt: new Date().toISOString(),
          description: form.description.trim() || t('records.defaultDesc'),
          metadata: { source: 'form', env: 'demo' },
        }
        setRecords((prev) => [created, ...prev])
        toast.success(t('records.createdToast', { name: created.name }))
      }
      setSaving(false)
      setEditOpen(false)
    }, 280)
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    if (toggleTimers.has(deleteTarget.id)) {
      window.clearTimeout(toggleTimers.get(deleteTarget.id))
      removeToggle(deleteTarget.id)
    }
    setRecords((prev) => prev.filter((row) => row.id !== deleteTarget.id))
    toast.success(t('records.deletedToast', { name: deleteTarget.name }))
    setDeleteTarget(null)
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('nav.records')}
        actions={
          <Button onClick={openCreate}>
            <PlusIcon data-icon="inline-start" />
            {t('records.newRecord')}
          </Button>
        }
      />

      <Card>
        <CardHeader className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-base tabular-nums">
              {t('records.listTitle', { count: filtered.length })}
            </CardTitle>
            <ToggleGroup
              type="single"
              variant="outline"
              size="sm"
              value={categoryFilter}
              onValueChange={(v) => v && setCategoryFilter(v)}
            >
              <ToggleGroupItem value="all">{t('common.all')}</ToggleGroupItem>
              <ToggleGroupItem value="service">{t('category.service')}</ToggleGroupItem>
              <ToggleGroupItem value="pipeline">{t('category.pipeline')}</ToggleGroupItem>
              <ToggleGroupItem value="dataset">{t('category.dataset')}</ToggleGroupItem>
            </ToggleGroup>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <InputGroup className="w-full sm:w-64">
              <InputGroupAddon align="inline-start">
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput
                placeholder={t('records.searchPlaceholder')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </InputGroup>

            <Combobox
              value={workspaceFilter}
              active={workspaceFilter !== 'all'}
              onValueChange={(value) => {
                setWorkspaceFilter(value)
                if (value === 'all') {
                  setSearchParams({})
                } else {
                  setSearchParams({ workspace: value })
                }
              }}
              className="w-44"
              placeholder={t('records.allWorkspaces')}
              searchPlaceholder={t('records.searchWorkspaces')}
              options={[
                { value: 'all', label: t('records.allWorkspaces') },
                ...workspaces.map((ws) => ({ value: ws.id, label: ws.name })),
              ]}
            />

            <Combobox
              value={statusFilter}
              active={statusFilter !== 'all'}
              onValueChange={setStatusFilter}
              searchable={false}
              className="w-36"
              options={[
                { value: 'all', label: t('records.allStatuses') },
                { value: 'active', label: t('status.active') },
                { value: 'paused', label: t('status.paused') },
                { value: 'archived', label: t('status.archived') },
              ]}
            />
          </div>
        </CardHeader>

        <CardContent>
          <SmoothHeightBox clipPadding={false}>
            {filtered.length === 0 ? (
              <Empty>
                <EmptyHeader>
                  <EmptyTitle>{t('records.emptyTitle')}</EmptyTitle>
                  <EmptyDescription>{t('records.emptyDesc')}</EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button variant="outline" size="sm" onClick={resetFilters}>
                    {t('records.resetFilters')}
                  </Button>
                </EmptyContent>
              </Empty>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{t('records.colName')}</TableHead>
                      <TableHead>{t('records.colWorkspace')}</TableHead>
                      <TableHead>{t('records.colCategory')}</TableHead>
                      <TableHead>{t('records.colUsage')}</TableHead>
                      <TableHead>{t('common.status')}</TableHead>
                      <TableHead>{t('common.enabled')}</TableHead>
                      <TableHead>{t('records.colUpdatedAt')}</TableHead>
                      <TableHead className="text-right">{t('common.actions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((item) => {
                      const statusMeta = STATUS_META[item.status]
                      const isBusy = toggleTimers.has(item.id)
                      return (
                        <TableRow key={item.id}>
                          <TableCell>
                            <div className="flex min-w-0 flex-col gap-0.5">
                              <span className="truncate font-medium">{item.name}</span>
                              <span className="truncate font-mono text-xs text-muted-foreground">
                                {item.code}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm">
                            {workspaceMap.get(item.workspaceId) || t('common.unknown')}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{t(CATEGORY_KEYS[item.category])}</Badge>
                          </TableCell>
                          <TableCell className="min-w-32">
                            <div className="flex items-center gap-2">
                              <Progress value={item.usage} className="h-1.5 w-20" />
                              <span className="text-xs text-muted-foreground tabular-nums">
                                {item.usage}%
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={statusMeta.variant}>{t(statusMeta.labelKey)}</Badge>
                          </TableCell>
                          <TableCell>
                            <Switch
                              checked={item.status === 'active'}
                              disabled={item.status === 'archived'}
                              loading={isBusy}
                              onCheckedChange={() => handleToggleStatus(item)}
                              aria-label={t('records.toggleAria', { name: item.name })}
                            />
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground tabular-nums">
                            {formatDateTime(item.updatedAt, locale)}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label={t('common.viewDetails')}
                                onClick={() => setDetailTarget(item)}
                              >
                                <EyeIcon />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label={t('records.editAria')}
                                onClick={() => openEdit(item)}
                              >
                                <PencilIcon />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label={t('records.deleteAria')}
                                onClick={() => setDeleteTarget(item)}
                              >
                                <Trash2Icon />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </SmoothHeightBox>
        </CardContent>
      </Card>

      {/* Right-side detail drawer */}
      <Sheet open={Boolean(detailTarget)} onOpenChange={(o) => !o && setDetailTarget(null)}>
        <SheetContent size="lg" className="flex flex-col">
          <SheetHeader>
            <SheetTitle>{detailTarget?.name || t('records.detailFallback')}</SheetTitle>
            <SheetDescription>{detailTarget?.description}</SheetDescription>
          </SheetHeader>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-2">
            {detailTarget && (
              <DetailSections
                sections={buildDetailSections(
                  detailTarget,
                  workspaceMap.get(detailTarget.workspaceId) || t('common.unknown'),
                  locale,
                  t,
                )}
              />
            )}
          </div>
          <SheetFooter className="flex-row justify-end gap-2 border-t pt-3">
            <Button variant="outline" onClick={() => setDetailTarget(null)}>
              {t('common.close')}
            </Button>
            {detailTarget && (
              <Button
                onClick={() => {
                  const target = detailTarget
                  setDetailTarget(null)
                  openEdit(target)
                }}
              >
                {t('records.editAria')}
              </Button>
            )}
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Right-side create/edit form drawer */}
      <Sheet open={editOpen} onOpenChange={setEditOpen}>
        <SheetContent size="lg" className="flex flex-col">
          <SheetHeader>
            <SheetTitle>
              {editingRecord ? t('records.formEditTitle') : t('records.formCreateTitle')}
            </SheetTitle>
            <SheetDescription>{t('records.formDesc')}</SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSave} className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
              <FieldGroup>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="rec-name">{t('records.fieldName')}</FieldLabel>
                    <Input
                      id="rec-name"
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder={t('records.fieldNamePlaceholder')}
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="rec-code">{t('records.fieldCode')}</FieldLabel>
                    <Input
                      id="rec-code"
                      value={form.code}
                      onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
                      placeholder={t('records.fieldCodePlaceholder')}
                      required
                    />
                  </Field>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="rec-ws">{t('records.fieldWorkspace')}</FieldLabel>
                    <Combobox
                      id="rec-ws"
                      value={form.workspaceId}
                      onValueChange={(v) => setForm((p) => ({ ...p, workspaceId: v }))}
                      options={workspaces.map((ws) => ({ value: ws.id, label: ws.name }))}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="rec-cat">{t('records.fieldCategory')}</FieldLabel>
                    <Combobox
                      id="rec-cat"
                      searchable={false}
                      value={form.category}
                      onValueChange={(v) =>
                        setForm((p) => ({ ...p, category: v as RecordItem['category'] }))
                      }
                      options={[
                        { value: 'service', label: t('category.service') },
                        { value: 'pipeline', label: t('category.pipeline') },
                        { value: 'dataset', label: t('category.dataset') },
                      ]}
                    />
                  </Field>
                </div>

                <Field>
                  <FieldLabel htmlFor="rec-owner">{t('records.fieldOwner')}</FieldLabel>
                  <Input
                    id="rec-owner"
                    value={form.owner}
                    onChange={(e) => setForm((p) => ({ ...p, owner: e.target.value }))}
                    placeholder={t('records.fieldOwnerPlaceholder')}
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="rec-tags">{t('records.fieldTags')}</FieldLabel>
                  <Input
                    id="rec-tags"
                    value={form.tagsText}
                    onChange={(e) => setForm((p) => ({ ...p, tagsText: e.target.value }))}
                    placeholder={t('records.fieldTagsPlaceholder')}
                  />
                  <FieldDescription>{t('records.fieldTagsDesc')}</FieldDescription>
                </Field>

                <Field>
                  <FieldLabel htmlFor="rec-desc">{t('records.fieldDesc')}</FieldLabel>
                  <Textarea
                    id="rec-desc"
                    value={form.description}
                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                    placeholder={t('records.fieldDescPlaceholder')}
                  />
                </Field>
              </FieldGroup>
            </div>
            <SheetFooter className="flex-row justify-end gap-2 border-t pt-3">
              <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Spinner data-icon="inline-start" />}
                {t('records.saveRecord')}
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      {/* Destructive confirmation */}
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('records.deleteTitle', { name: deleteTarget?.name ?? '' })}
            </AlertDialogTitle>
            <AlertDialogDescription>{t('records.deleteDesc')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>
              {t('common.confirmDelete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
