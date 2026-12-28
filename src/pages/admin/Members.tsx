import { useMemo, useState } from 'react'
import {
  EyeIcon,
  EyeOffIcon,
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
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Combobox } from '@/components/ui/combobox'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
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
import { PageHeader } from '@/components/common/PageHeader'
import { INITIAL_MEMBERS } from '@/data/mock-data'
import { formatDateTime } from '@/lib/format'
import type { MemberItem, UserRole } from '@/types'

const ROLE_LABELS: Record<UserRole, string> = {
  root: 'Root',
  admin: '管理员',
  user: '成员',
}

export function MembersPage() {
  const [members, setMembers] = useState<MemberItem[]>(INITIAL_MEMBERS)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  const [sheetOpen, setSheetOpen] = useState(false)
  const [editing, setEditing] = useState<MemberItem | null>(null)
  const [showPwd, setShowPwd] = useState(false)
  const [form, setForm] = useState({
    username: '',
    email: '',
    role: 'user' as UserRole,
    team: '核心平台',
    password: '',
  })

  const [deleteTarget, setDeleteTarget] = useState<MemberItem | null>(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return members.filter((m) => {
      if (roleFilter !== 'all' && m.role !== roleFilter) return false
      if (statusFilter !== 'all' && m.status !== statusFilter) return false
      if (q) {
        const hay = `${m.username} ${m.email ?? ''} ${m.team}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [members, search, roleFilter, statusFilter])

  const openCreate = () => {
    setEditing(null)
    setShowPwd(false)
    setForm({ username: '', email: '', role: 'user', team: '核心平台', password: '' })
    setSheetOpen(true)
  }

  const openEdit = (member: MemberItem) => {
    setEditing(member)
    setShowPwd(false)
    setForm({
      username: member.username,
      email: member.email ?? '',
      role: member.role,
      team: member.team,
      password: '',
    })
    setSheetOpen(true)
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.username.trim()) return
    if (editing) {
      setMembers((prev) =>
        prev.map((m) =>
          m.id === editing.id
            ? {
                ...m,
                email: form.email.trim() || null,
                role: form.role,
                team: form.team.trim() || '默认团队',
              }
            : m,
        ),
      )
      toast.success(`已更新成员「${editing.username}」`)
    } else {
      const created: MemberItem = {
        id: `mem-${Date.now().toString(36)}`,
        username: form.username.trim(),
        email: form.email.trim() || null,
        role: form.role,
        status: 'active',
        team: form.team.trim() || '默认团队',
        lastActiveAt: null,
        createdAt: new Date().toISOString(),
      }
      setMembers((prev) => [created, ...prev])
      toast.success(`已添加成员「${created.username}」`)
    }
    setSheetOpen(false)
  }

  const toggleStatus = (member: MemberItem) => {
    if (member.role === 'root') return
    const nextStatus: MemberItem['status'] = member.status === 'active' ? 'disabled' : 'active'
    setMembers((prev) =>
      prev.map((m) => (m.id === member.id ? { ...m, status: nextStatus } : m)),
    )
    toast.success(`成员「${member.username}」已${nextStatus === 'active' ? '启用' : '停用'}`)
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="成员管理"
        description="管理员专属示例页：管理团队成员角色、启停状态与基础信息"
        actions={
          <Button onClick={openCreate}>
            <PlusIcon data-icon="inline-start" />
            添加成员
          </Button>
        }
      />

      <Card>
        <CardHeader className="flex flex-col gap-3">
          <CardTitle className="text-base tabular-nums">成员列表 ({filtered.length})</CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            <InputGroup className="w-full sm:w-64">
              <InputGroupAddon align="inline-start">
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput
                placeholder="搜索用户名、邮箱或团队..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </InputGroup>
            <Combobox
              value={roleFilter}
              searchable={false}
              onValueChange={setRoleFilter}
              className="w-36"
              options={[
                { value: 'all', label: '全部角色' },
                { value: 'root', label: 'Root' },
                { value: 'admin', label: '管理员' },
                { value: 'user', label: '成员' },
              ]}
            />
            <Combobox
              value={statusFilter}
              searchable={false}
              onValueChange={setStatusFilter}
              className="w-36"
              options={[
                { value: 'all', label: '全部状态' },
                { value: 'active', label: '正常' },
                { value: 'disabled', label: '已停用' },
              ]}
            />
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>成员</TableHead>
                <TableHead>角色</TableHead>
                <TableHead>团队</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>启用</TableHead>
                <TableHead>最近活跃</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((m) => (
                <TableRow key={m.id}>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <Avatar className="size-8 rounded-lg">
                        <AvatarFallback className="rounded-lg bg-primary/12 text-xs font-medium text-primary">
                          {m.username.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate font-medium">{m.username}</span>
                        <span className="truncate text-xs text-muted-foreground">
                          {m.email || '未绑定邮箱'}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={m.role === 'user' ? 'outline' : 'secondary'}>
                      {ROLE_LABELS[m.role]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">{m.team}</TableCell>
                  <TableCell>
                    <Badge variant={m.status === 'active' ? 'success' : 'outline'}>
                      {m.status === 'active' ? '正常' : '已停用'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={m.status === 'active'}
                      disabled={m.role === 'root'}
                      onCheckedChange={() => toggleStatus(m)}
                      aria-label={`切换 ${m.username} 状态`}
                    />
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground tabular-nums">
                    {formatDateTime(m.lastActiveAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="编辑成员"
                        onClick={() => openEdit(m)}
                      >
                        <PencilIcon />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="删除成员"
                        disabled={m.role === 'root'}
                        onClick={() => setDeleteTarget(m)}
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

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent size="md" className="flex flex-col">
          <SheetHeader>
            <SheetTitle>{editing ? `编辑成员 · ${editing.username}` : '添加新成员'}</SheetTitle>
            <SheetDescription>配置账号角色、所属团队与初始密码。</SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSave} className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="mem-user">用户名</FieldLabel>
                  <Input
                    id="mem-user"
                    value={form.username}
                    disabled={Boolean(editing)}
                    onChange={(e) => setForm((p) => ({ ...p, username: e.target.value }))}
                    spellCheck={false}
                    autoCapitalize="none"
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="mem-email">邮箱</FieldLabel>
                  <Input
                    id="mem-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                    spellCheck={false}
                    placeholder="name@example.com"
                  />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="mem-role">角色</FieldLabel>
                    <Combobox
                      id="mem-role"
                      searchable={false}
                      value={form.role}
                      disabled={editing?.role === 'root'}
                      onValueChange={(v) => setForm((p) => ({ ...p, role: v as UserRole }))}
                      options={[
                        { value: 'user', label: '成员' },
                        { value: 'admin', label: '管理员' },
                      ]}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="mem-team">团队</FieldLabel>
                    <Input
                      id="mem-team"
                      value={form.team}
                      onChange={(e) => setForm((p) => ({ ...p, team: e.target.value }))}
                    />
                  </Field>
                </div>
                {!editing && (
                  <Field>
                    <FieldLabel htmlFor="mem-pwd">初始密码</FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        id="mem-pwd"
                        type={showPwd ? 'text' : 'password'}
                        value={form.password}
                        onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                        placeholder="至少 6 位"
                        minLength={6}
                        required
                      />
                      <InputGroupAddon align="inline-end">
                        <InputGroupButton
                          aria-label={showPwd ? '隐藏密码' : '显示密码'}
                          onClick={() => setShowPwd((prev) => !prev)}
                        >
                          {showPwd ? <EyeOffIcon /> : <EyeIcon />}
                        </InputGroupButton>
                      </InputGroupAddon>
                    </InputGroup>
                  </Field>
                )}
              </FieldGroup>
            </div>
            <SheetFooter className="flex-row justify-end gap-2 border-t pt-3">
              <Button type="button" variant="outline" onClick={() => setSheetOpen(false)}>
                取消
              </Button>
              <Button type="submit">保存</Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除成员「{deleteTarget?.username}」？</AlertDialogTitle>
            <AlertDialogDescription>此操作仅更新当前演示数据。</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!deleteTarget) return
                setMembers((prev) => prev.filter((m) => m.id !== deleteTarget.id))
                toast.success(`已删除成员「${deleteTarget.username}」`)
                setDeleteTarget(null)
              }}
            >
              确认删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
