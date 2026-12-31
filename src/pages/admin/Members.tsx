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
import { SmoothHeightBox } from '@/components/layout/SmoothHeightBox'
import { INITIAL_MEMBERS } from '@/data/mock-data'
import { useI18n } from '@/i18n'
import { formatDateTime } from '@/lib/format'
import type { MemberItem, UserRole } from '@/types'

const ROLE_KEYS: Record<UserRole, 'role.root' | 'role.admin' | 'role.user'> = {
  root: 'role.root',
  admin: 'role.admin',
  user: 'role.user',
}

export function MembersPage() {
  const { locale, t } = useI18n()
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
      toast.success(t('members.updatedToast', { name: editing.username }))
    } else {
      const created: MemberItem = {
        id: `mem-${Date.now().toString(36)}`,
        username: form.username.trim(),
        email: form.email.trim() || null,
        role: form.role,
        status: 'active',
        team: form.team.trim() || t('common.defaultTeam'),
        lastActiveAt: null,
        createdAt: new Date().toISOString(),
      }
      setMembers((prev) => [created, ...prev])
      toast.success(t('members.createdToast', { name: created.username }))
    }
    setSheetOpen(false)
  }

  const toggleStatus = (member: MemberItem) => {
    if (member.role === 'root') return
    const nextStatus: MemberItem['status'] = member.status === 'active' ? 'disabled' : 'active'
    setMembers((prev) =>
      prev.map((m) => (m.id === member.id ? { ...m, status: nextStatus } : m)),
    )
    toast.success(
      t('members.toggledToast', {
        name: member.username,
        state: nextStatus === 'active' ? t('common.enabled') : t('common.disabled'),
      }),
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={t('nav.members')}
        actions={
          <Button onClick={openCreate}>
            <PlusIcon data-icon="inline-start" />
            {t('members.addMember')}
          </Button>
        }
      />

      <Card>
        <CardHeader className="flex flex-col gap-3">
          <CardTitle className="text-base tabular-nums">
            {t('members.listTitle', { count: filtered.length })}
          </CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            <InputGroup className="w-full sm:w-64">
              <InputGroupAddon align="inline-start">
                <SearchIcon />
              </InputGroupAddon>
              <InputGroupInput
                placeholder={t('members.searchPlaceholder')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </InputGroup>
            <Combobox
              value={roleFilter}
              searchable={false}
              active={roleFilter !== 'all'}
              onValueChange={setRoleFilter}
              className="w-36"
              options={[
                { value: 'all', label: t('members.allRoles') },
                { value: 'root', label: t('role.root') },
                { value: 'admin', label: t('role.admin') },
                { value: 'user', label: t('role.user') },
              ]}
            />
            <Combobox
              value={statusFilter}
              searchable={false}
              active={statusFilter !== 'all'}
              onValueChange={setStatusFilter}
              className="w-36"
              options={[
                { value: 'all', label: t('members.allStatuses') },
                { value: 'active', label: t('status.memberActive') },
                { value: 'disabled', label: t('status.memberDisabled') },
              ]}
            />
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <SmoothHeightBox clipPadding={false}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('members.colMember')}</TableHead>
                  <TableHead>{t('members.colRole')}</TableHead>
                  <TableHead>{t('members.colTeam')}</TableHead>
                  <TableHead>{t('common.status')}</TableHead>
                  <TableHead>{t('common.enabled')}</TableHead>
                  <TableHead>{t('members.colLastActive')}</TableHead>
                  <TableHead className="text-right">{t('common.actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Avatar className="size-8 rounded-lg">
                          <AvatarFallback className="bg-primary/12 text-xs font-medium text-primary">
                            {m.username.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate font-medium">{m.username}</span>
                          <span className="truncate text-xs text-muted-foreground">
                            {m.email || t('user.noEmail')}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={m.role === 'user' ? 'outline' : 'secondary'}>
                        {t(ROLE_KEYS[m.role])}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">{m.team}</TableCell>
                    <TableCell>
                      <Badge variant={m.status === 'active' ? 'success' : 'outline'}>
                        {m.status === 'active'
                          ? t('status.memberActive')
                          : t('status.memberDisabled')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={m.status === 'active'}
                        disabled={m.role === 'root'}
                        onCheckedChange={() => toggleStatus(m)}
                        aria-label={t('members.toggleAria', { name: m.username })}
                      />
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground tabular-nums">
                      {formatDateTime(m.lastActiveAt, locale)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={t('members.editAria')}
                          onClick={() => openEdit(m)}
                        >
                          <PencilIcon />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={t('members.deleteAria')}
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
          </SmoothHeightBox>
        </CardContent>
      </Card>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent size="md" className="flex flex-col">
          <SheetHeader>
            <SheetTitle>
              {editing
                ? t('members.editTitle', { name: editing.username })
                : t('members.createTitle')}
            </SheetTitle>
            <SheetDescription>{t('members.sheetDesc')}</SheetDescription>
          </SheetHeader>
          <form onSubmit={handleSave} className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="mem-user">{t('auth.username')}</FieldLabel>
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
                  <FieldLabel htmlFor="mem-email">{t('members.fieldEmail')}</FieldLabel>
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
                    <FieldLabel htmlFor="mem-role">{t('members.fieldRole')}</FieldLabel>
                    <Combobox
                      id="mem-role"
                      searchable={false}
                      value={form.role}
                      disabled={editing?.role === 'root'}
                      onValueChange={(v) => setForm((p) => ({ ...p, role: v as UserRole }))}
                      options={[
                        { value: 'user', label: t('role.user') },
                        { value: 'admin', label: t('role.admin') },
                      ]}
                    />
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="mem-team">{t('members.fieldTeam')}</FieldLabel>
                    <Input
                      id="mem-team"
                      value={form.team}
                      onChange={(e) => setForm((p) => ({ ...p, team: e.target.value }))}
                    />
                  </Field>
                </div>
                {!editing && (
                  <Field>
                    <FieldLabel htmlFor="mem-pwd">{t('members.fieldPassword')}</FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        id="mem-pwd"
                        type={showPwd ? 'text' : 'password'}
                        value={form.password}
                        onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
                        placeholder={t('auth.passwordMinPlaceholder')}
                        minLength={6}
                        required
                      />
                      <InputGroupAddon align="inline-end">
                        <InputGroupButton
                          aria-label={showPwd ? t('pwd.hide') : t('pwd.show')}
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
                {t('common.cancel')}
              </Button>
              <Button type="submit">{t('common.save')}</Button>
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
            <AlertDialogTitle>
              {t('members.deleteTitle', { name: deleteTarget?.username ?? '' })}
            </AlertDialogTitle>
            <AlertDialogDescription>{t('members.deleteDesc')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!deleteTarget) return
                setMembers((prev) => prev.filter((m) => m.id !== deleteTarget.id))
                toast.success(t('members.deletedToast', { name: deleteTarget.username }))
                setDeleteTarget(null)
              }}
            >
              {t('common.confirmDelete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
