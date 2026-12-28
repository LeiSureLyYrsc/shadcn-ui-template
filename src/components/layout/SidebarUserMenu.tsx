import { useRef, useState } from 'react'
import {
  ChevronsUpDownIcon,
  EyeIcon,
  EyeOffIcon,
  LogInIcon,
  LogOutIcon,
  SettingsIcon,
  ShieldIcon,
  SparklesIcon,
  UserCogIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { Spinner } from '@/components/ui/spinner'
import { useAuth } from '@/context/auth'
import { useI18n } from '@/i18n'
import { useTransitionNavigate } from '@/lib/view-transition'

export function SidebarUserMenu({
  onAction,
  onChangePassword,
}: {
  onAction?: () => void
  onChangePassword: () => void
}) {
  const { user, isDemoMode, logout, switchDemoRole } = useAuth()
  const { t } = useI18n()
  const { state, isMobile } = useSidebar()
  const transitionNavigate = useTransitionNavigate()
  const openSideways = !isMobile && state === 'collapsed'

  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const pressInnerRef = useRef<HTMLSpanElement | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  const selectAction = (action: () => void) => () => {
    onAction?.()
    action()
  }

  const playTriggerPress = () => {
    const el = pressInnerRef.current
    if (!el) return
    el.classList.remove('app-tap-press')
    void el.offsetWidth
    el.classList.add('app-tap-press')
  }

  const initials = (user?.username || 'U').slice(0, 2).toUpperCase()
  const isAdmin = user?.role === 'admin' || user?.role === 'root'
  const roleLabel =
    user?.role === 'root'
      ? t('role.badgeRoot')
      : user?.role === 'admin'
        ? t('role.badgeAdmin')
        : t('role.badgeUser')

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              ref={triggerRef}
              size="lg"
              data-tap-animated=""
              tooltip={openSideways ? user?.username || t('user.fallbackName') : undefined}
              onPointerDown={() => playTriggerPress()}
              className="transition-colors duration-150 data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
              <span
                ref={pressInnerRef}
                onAnimationEnd={(e) => {
                  if (e.animationName === 'app-tap-press') {
                    e.currentTarget.classList.remove('app-tap-press')
                  }
                }}
                className="flex min-w-0 flex-1 items-center gap-2 group-data-[collapsible=icon]:gap-0"
              >
                <Avatar className="size-8 rounded-lg">
                  <AvatarFallback className="rounded-lg bg-primary/12 font-medium text-primary">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none group-data-[collapsible=icon]:pointer-events-none group-data-[collapsible=icon]:-translate-x-1.5 group-data-[collapsible=icon]:opacity-0">
                  <span className="flex items-center gap-1.5 truncate font-medium">
                    <span className="truncate">{user?.username}</span>
                    <Badge variant="secondary" className="shrink-0 text-[10px]">
                      {roleLabel}
                    </Badge>
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {user?.email || user?.department}
                  </span>
                </div>
                <ChevronsUpDownIcon className="ml-auto transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none group-data-[collapsible=icon]:pointer-events-none group-data-[collapsible=icon]:-translate-x-1.5 group-data-[collapsible=icon]:opacity-0" />
              </span>
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="app-user-menu-content w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            side={openSideways ? 'right' : 'top'}
            align={openSideways ? 'end' : 'start'}
            sideOffset={openSideways ? 8 : 6}
            onPointerDownOutside={(event) => {
              const orig = event.detail.originalEvent
              const rect = triggerRef.current?.getBoundingClientRect()
              if (!rect || typeof orig.clientX !== 'number' || typeof orig.clientY !== 'number') {
                return
              }
              if (
                orig.clientX >= rect.left &&
                orig.clientX <= rect.right &&
                orig.clientY >= rect.top &&
                orig.clientY <= rect.bottom
              ) {
                playTriggerPress()
              }
            }}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2.5 px-2 py-2 text-left text-sm">
                <Avatar className="size-8 rounded-lg">
                  <AvatarFallback className="rounded-lg bg-primary/12 font-medium text-primary">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate font-medium">{user?.username}</span>
                    <Badge variant="outline" className="shrink-0 text-[10px]">
                      {user?.department || t('common.defaultTeam')}
                    </Badge>
                  </div>
                  <span className="truncate text-xs text-muted-foreground">
                    {user?.email || t('user.noEmail')}
                  </span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              {isAdmin && (
                <DropdownMenuItem
                  onSelect={selectAction(() => transitionNavigate('/admin/settings'))}
                >
                  <SettingsIcon />
                  {t('user.settings')}
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onSelect={selectAction(onChangePassword)}>
                <ShieldIcon />
                {t('user.changePassword')}
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              {isDemoMode && (
                <DropdownMenuItem
                  onSelect={selectAction(() => {
                    const nextRole = isAdmin ? 'user' : 'root'
                    switchDemoRole(nextRole)
                    toast.info(
                      nextRole === 'user'
                        ? t('user.switchedToUser')
                        : t('user.switchedToAdmin'),
                    )
                    if (nextRole === 'user' && window.location.pathname.startsWith('/admin')) {
                      transitionNavigate('/')
                    }
                  })}
                >
                  <UserCogIcon />
                  {isAdmin ? t('user.switchToUser') : t('user.switchToAdmin')}
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onSelect={selectAction(() => transitionNavigate('/login'))}>
                <LogInIcon />
                {t('topbar.previewLogin')}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={selectAction(() => transitionNavigate('/setup'))}>
                <SparklesIcon />
                {t('topbar.previewSetup')}
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                onSelect={selectAction(async () => {
                  await logout()
                  transitionNavigate('/login')
                })}
              >
                <LogOutIcon />
                {t('user.logout')}
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

export function ChangePasswordSheet({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { isDemoMode, changePassword } = useAuth()
  const { t } = useI18n()
  const [curPwd, setCurPwd] = useState('')
  const [newPwd, setNewPwd] = useState('')
  const [showCur, setShowCur] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [saving, setSaving] = useState(false)

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setCurPwd('')
      setNewPwd('')
      setShowCur(false)
      setShowNew(false)
    }
    onOpenChange(nextOpen)
  }

  const handleChangePwd = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      await changePassword({ currentPassword: curPwd, newPassword: newPwd })
      toast.success(isDemoMode ? t('user.pwdUpdatedDemo') : t('user.pwdUpdated'))
      handleOpenChange(false)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('user.pwdFailed'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent size="md" className="flex flex-col">
        <SheetHeader>
          <SheetTitle>{t('user.pwdTitle')}</SheetTitle>
          <SheetDescription>{t('user.pwdDesc')}</SheetDescription>
        </SheetHeader>
        <form onSubmit={handleChangePwd} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="sidebar-cur-pwd">{t('user.curPwd')}</FieldLabel>
                <InputGroup>
                  <InputGroupInput
                    id="sidebar-cur-pwd"
                    name="current-password"
                    type={showCur ? 'text' : 'password'}
                    autoComplete="current-password"
                    enterKeyHint="next"
                    value={curPwd}
                    onChange={(e) => setCurPwd(e.target.value)}
                    required
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      aria-label={showCur ? t('user.hideCurPwd') : t('user.showCurPwd')}
                      onClick={() => setShowCur((prev) => !prev)}
                    >
                      {showCur ? <EyeOffIcon /> : <EyeIcon />}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
              </Field>
              <Field>
                <FieldLabel htmlFor="sidebar-new-pwd">{t('user.newPwd')}</FieldLabel>
                <InputGroup>
                  <InputGroupInput
                    id="sidebar-new-pwd"
                    name="new-password"
                    type={showNew ? 'text' : 'password'}
                    autoComplete="new-password"
                    enterKeyHint="done"
                    value={newPwd}
                    onChange={(e) => setNewPwd(e.target.value)}
                    minLength={6}
                    required
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      aria-label={showNew ? t('user.hideNewPwd') : t('user.showNewPwd')}
                      onClick={() => setShowNew((prev) => !prev)}
                    >
                      {showNew ? <EyeOffIcon /> : <EyeIcon />}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
              </Field>
            </FieldGroup>
          </div>
          <SheetFooter className="flex-row justify-end gap-2 border-t pt-3">
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Spinner data-icon="inline-start" />}
              {t('user.savePwd')}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
