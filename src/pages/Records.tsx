import { useEffect, useMemo, useState } from 'react'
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
import { useAppSettings } from '@/context/app-settings'
import { INITIAL_RECORDS } from '@/data/mock-data'
import { formatDateTime } from '@/lib/format'
import { pageLoading } from '@/lib/page-loading'
import type { DetailSection, RecordItem } from '@/types'

const CATEGORY_LABELS: Record<RecordItem['category'], string> = {
  service: '服务',
  pipeline: '流水线',
  dataset: '数据集',
}

const STATUS_META: Record<
  RecordItem['status'],
  { label: string; variant: 'success' | 'warning' | 'destructive' }
> = {
  active: { label: '运行中', variant: 'success' },
  paused: { label: '已暂停', variant: 'warning' },
  archived: { label: '已归档', variant: 'destructive' },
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

function buildDetailSections(record: RecordItem, workspaceName: string): DetailSection[] {
  return [
    ...(record.usage >= 80
      ? [
          {
            id: 'usage-alert',
            title: '水位提醒',
            kind: 'alert' as const,
            data: {
              title: '容量接近阈值',
              message: `当前使用率已达到 ${record.usage}%，建议及时扩容或清理历史任务。`,
              variant: 'destructive',
            },
          },
        ]
      : []),
    {
      id: 'basic',
      title: '基础属性',
      kind: 'kv_grid',
      data: {
        资源标识: record.code,
        所属空间: workspaceName,
        类型: CATEGORY_LABELS[record.category],
        负责人: record.owner,
        状态: STATUS_META[record.status].label,
        更新时间: formatDateTime(record.updatedAt),
        ...record.metadata,
      },
    },
    {
      id: 'quota',
      title: '资源配额',
      kind: 'progress_bars',
      data: [
        {
          key: 'capacity',
          label: '容量剩余',
          remaining: Math.max(0, record.limit - record.usage),
          total: record.limit,
          active: record.status === 'active',
        },
      ],
    },
    {
      id: 'tags',
      title: '标签',
      kind: 'badge_list',
      data: record.tags.length > 0 ? record.tags : ['未打标'],
    },
  ]
}

export function RecordsPage() {
  const { workspaces } = useAppSettings()
  const [searchParams, setSearchParams] = useSearchParams()
  const workspaceFromUrl = searchParams.get('workspace') || 'all'

  const [records, setRecords] = useState<RecordItem[]>(INITIAL_RECORDS)
  const [search, setSearch] = useState('')
  const [workspaceFilter, setWorkspaceFilter] = useState(workspaceFromUrl)
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [busyToggleId, setBusyToggleId] = useState<string | null>(null)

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

  const handleToggleStatus = (item: RecordItem) => {
    if (item.status === 'archived') return
    setBusyToggleId(item.id)
    pageLoading.pulse(320)
    const nextStatus: RecordItem['status'] = item.status === 'active' ? 'paused' : 'active'
    window.setTimeout(() => {
      setRecords((prev) =>
        prev.map((row) =>
          row.id === item.id
            ? { ...row, status: nextStatus, updatedAt: new Date().toISOString() }
            : row,
        ),
      )
      setBusyToggleId(null)
      toast.success(`「${item.name}」已${nextStatus === 'active' ? '启用' : '暂停'}`)
    }, 320)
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
        toast.success(`已更新「${form.name.trim()}」`)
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
          description: form.description.trim() || '通过抽屉表单新建的示例记录。',
          metadata: { 来源: '控制台表单', 环境: 'demo' },
        }
        setRecords((prev) => [created, ...prev])
        toast.success(`已创建「${created.name}」`)
      }
      setSaving(false)
      setEditOpen(false)
    }, 280)
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    setRecords((prev) => prev.filter((row) => row.id !== deleteTarget.id))
    toast.success(`已删除「${deleteTarget.name}」`)
    setDeleteTarget(null)
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="数据与任务"
        description="标准 CRUD 示范页：组合筛选、单行异步防抖开关、右侧抽屉详情/表单与破坏性确认"
        actions={
          <Button onClick={openCreate}>
            <PlusIcon data-icon="inline-start" />
            新建记录
          </Button>
        }
      />

      <Card>
        <CardHeader className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-base tabular-nums">
              资源清单 ({filtered.length})
            </CardTitle>
            <ToggleGroup
              type="single"
              variant="outline"
              size="sm"
              value={categoryFilter}
              onValueChange={(v) => v && setCategoryFilter(v)}
            >
              <ToggleGroupItem value="all">全部</ToggleGroupItem>
              <ToggleGroupItem value="service">服务</ToggleGroupItem>
              <ToggleGroupItem value="pipeline">流水线</ToggleGroupItem>
              <ToggleGroupItem value="dataset">数据集</ToggleGroupItem>
            </ToggleGroup>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <InputGroup className="w-full sm:w-64">
              <InputGroupAddon align="inline-start">
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput
                placeholder="搜索名称、标识、标签..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </InputGroup>

            <Combobox
              value={workspaceFilter}
              onValueChange={(value) => {
                setWorkspaceFilter(value)
                if (value === 'all') {
                  setSearchParams({})
                } else {
                  setSearchParams({ workspace: value })
                }
              }}
              className="w-44"
              placeholder="全部空间"
              searchPlaceholder="搜索空间..."
              options={[
                { value: 'all', label: '全部空间' },
                ...workspaces.map((ws) => ({ value: ws.id, label: ws.name })),
              ]}
            />

            <Combobox
              value={statusFilter}
              onValueChange={setStatusFilter}
              searchable={false}
              className="w-36"
              options={[
                { value: 'all', label: '全部状态' },
                { value: 'active', label: '运行中' },
                { value: 'paused', label: '已暂停' },
                { value: 'archived', label: '已归档' },
              ]}
            />
          </div>
        </CardHeader>

        <CardContent>
          {filtered.length === 0 ? (
            <Empty>
              <EmptyHeader>
                <EmptyTitle>未找到匹配的记录</EmptyTitle>
                <EmptyDescription>尝试调整搜索关键字或清除筛选条件。</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  重置筛选
                </Button>
              </EmptyContent>
            </Empty>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>名称 / 标识</TableHead>
                    <TableHead>空间</TableHead>
                    <TableHead>类型</TableHead>
                    <TableHead>使用率</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>启用</TableHead>
                    <TableHead>更新时间</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((item) => {
                    const statusMeta = STATUS_META[item.status]
                    const isBusy = busyToggleId === item.id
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
                          {workspaceMap.get(item.workspaceId) || '未分配'}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{CATEGORY_LABELS[item.category]}</Badge>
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
                          <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={item.status === 'active'}
                              disabled={item.status === 'archived' || isBusy}
                              onCheckedChange={() => handleToggleStatus(item)}
                              aria-label={`切换 ${item.name} 启停状态`}
                            />
                            {isBusy && <Spinner className="size-3.5 text-muted-foreground" />}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground tabular-nums">
                          {formatDateTime(item.updatedAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label="查看详情"
                              onClick={() => setDetailTarget(item)}
                            >
                              <EyeIcon />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label="编辑记录"
                              onClick={() => openEdit(item)}
                            >
                              <PencilIcon />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label="删除记录"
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
        </CardContent>
      </Card>

      {/* Right-side detail drawer */}
      <Sheet open={Boolean(detailTarget)} onOpenChange={(o) => !o && setDetailTarget(null)}>
        <SheetContent size="lg" className="flex flex-col">
          <SheetHeader>
            <SheetTitle>{detailTarget?.name || '记录详情'}</SheetTitle>
            <SheetDescription>{detailTarget?.description}</SheetDescription>
          </SheetHeader>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-2">
            {detailTarget && (
              <DetailSections
                sections={buildDetailSections(
                  detailTarget,
                  workspaceMap.get(detailTarget.workspaceId) || '未分配',
                )}
              />
            )}
          </div>
          <SheetFooter className="flex-row justify-end gap-2 border-t pt-3">
            <Button variant="outline" onClick={() => setDetailTarget(null)}>
              关闭
            </Button>
            {detailTarget && (
              <Button
                onClick={() => {
                  const target = detailTarget
                  setDetailTarget(null)
                  openEdit(target)
                }}
              >
                编辑记录
              </Button>
            )}
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Right-side create/edit form drawer */}
      <Sheet open={editOpen} onOpenChange={setEditOpen}>
        <SheetContent size="lg" className="flex flex-col">
          <SheetHeader>
            <SheetTitle>{editingRecord ? '编辑记录' : '新建记录'}</SheetTitle>
            <SheetDescription>使用 FieldGroup + Combobox 构建的标准右侧抽屉表单。</SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSave} className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
              <FieldGroup>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="rec-name">资源名称</FieldLabel>
                    <Input
                      id="rec-name"
                      value={form.name}
                      onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                      placeholder="例如：订单消息队列"
                      required
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="rec-code">唯一标识</FieldLabel>
                    <Input
                      id="rec-code"
                      value={form.code}
                      onChange={(e) => setForm((p) => ({ ...p, code: e.target.value }))}
                      placeholder="例如：order-events"
                      required
                    />
                  </Field>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="rec-ws">所属空间</FieldLabel>
                    <Combobox
                      id="rec-ws"
                      value={form.workspaceId}
                      onValueChange={(v) => setForm((p) => ({ ...p, workspaceId: v }))}
                      options={workspaces.map((ws) => ({ value: ws.id, label: ws.name }))}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="rec-cat">资源类型</FieldLabel>
                    <Combobox
                      id="rec-cat"
                      searchable={false}
                      value={form.category}
                      onValueChange={(v) =>
                        setForm((p) => ({ ...p, category: v as RecordItem['category'] }))
                      }
                      options={[
                        { value: 'service', label: '服务' },
                        { value: 'pipeline', label: '流水线' },
                        { value: 'dataset', label: '数据集' },
                      ]}
                    />
                  </Field>
                </div>

                <Field>
                  <FieldLabel htmlFor="rec-owner">负责人</FieldLabel>
                  <Input
                    id="rec-owner"
                    value={form.owner}
                    onChange={(e) => setForm((p) => ({ ...p, owner: e.target.value }))}
                    placeholder="输入负责人姓名"
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor="rec-tags">标签</FieldLabel>
                  <Input
                    id="rec-tags"
                    value={form.tagsText}
                    onChange={(e) => setForm((p) => ({ ...p, tagsText: e.target.value }))}
                    placeholder="多个标签用逗号分隔"
                  />
                  <FieldDescription>例如：production, canary, v2</FieldDescription>
                </Field>

                <Field>
                  <FieldLabel htmlFor="rec-desc">说明</FieldLabel>
                  <Textarea
                    id="rec-desc"
                    value={form.description}
                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                    placeholder="简述该资源的职责与变更记录"
                  />
                </Field>
              </FieldGroup>
            </div>
            <SheetFooter className="flex-row justify-end gap-2 border-t pt-3">
              <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>
                取消
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Spinner data-icon="inline-start" />}
                保存记录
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
            <AlertDialogTitle>确认删除「{deleteTarget?.name}」？</AlertDialogTitle>
            <AlertDialogDescription>
              此操作仅在本地演示数据中移除记录，真实项目中可接入 DELETE 接口并同步刷新列表。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>确认删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
