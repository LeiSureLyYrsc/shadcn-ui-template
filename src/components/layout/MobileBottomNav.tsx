import { useEffect, useMemo, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import {
  FolderIcon,
  Layers3Icon,
  LayoutGridIcon,
  PlusIcon,
  XIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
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
import {
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from '@/components/ui/sidebar'
import { Switch } from '@/components/ui/switch'
import { SidebarRepoLink } from '@/components/layout/SidebarRepoLink'
import { SidebarUserMenu } from '@/components/layout/SidebarUserMenu'
import { APP_CONFIG, NAV_GROUPS, type NavItemConfig } from '@/config'
import { useAppSettings } from '@/context/app-settings'
import { useAuth } from '@/context/auth'
import { cn } from '@/lib/utils'
import { useTransitionNavigate } from '@/lib/view-transition'

function isNavItemActive(
  item: NavItemConfig,
  pathname: string,
  currentWorkspaceId: string | null,
): boolean {
  if (item.to === '/records' && currentWorkspaceId) {
    return false
  }
  return item.end
    ? pathname === item.to
    : pathname === item.to || pathname.startsWith(`${item.to}/`)
}

export function MobileBottomNav() {
  const location = useLocation()
  const { user } = useAuth()
  const { settings, workspaces, addWorkspace } = useAppSettings()
  const transitionNavigate = useTransitionNavigate()

  const [menuOpen, setMenuOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', isDefault: false })
  const [isWideMobile, setIsWideMobile] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return true
    }
    return window.matchMedia(`(min-width: ${APP_CONFIG.mobileNav.wideBreakpointPx}px)`).matches
  })

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    const mql = window.matchMedia(`(min-width: ${APP_CONFIG.mobileNav.wideBreakpointPx}px)`)
    const onChange = (event: MediaQueryListEvent) => setIsWideMobile(event.matches)
    setIsWideMobile(mql.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  const isAdmin = user?.role === 'admin' || user?.role === 'root'
  const currentWorkspaceId = new URLSearchParams(location.search).get('workspace')
  const maxSlots = isWideMobile
    ? APP_CONFIG.mobileNav.maxVisibleWide
    : APP_CONFIG.mobileNav.maxVisibleCompact

  const visibleGroups = useMemo(
    () =>
      NAV_GROUPS.filter((group) => !group.adminOnly || isAdmin)
        .map((group) => ({
          ...group,
          items: group.items.filter((item) => !item.adminOnly || isAdmin),
        }))
        .filter((group) => group.items.length > 0),
    [isAdmin],
  )

  const dockItems = useMemo(() => {
    const allItems = visibleGroups.flatMap((group) => group.items)
    const pinned = allItems.filter((item) => item.mobilePin)
    const unpinned = allItems.filter((item) => !item.mobilePin)
    return [...pinned, ...unpinned].slice(0, maxSlots)
  }, [visibleGroups, maxSlots])

  const hasHiddenActive = useMemo(() => {
    if (currentWorkspaceId) return true
    const allItems = visibleGroups.flatMap((group) => group.items)
    const activeItem = allItems.find((item) =>
      isNavItemActive(item, location.pathname, currentWorkspaceId),
    )
    if (!activeItem) return false
    return !dockItems.some((item) => item.to === activeItem.to)
  }, [visibleGroups, dockItems, location.pathname, currentWorkspaceId])

  const go = (to: string) => {
    setMenuOpen(false)
    if (`${location.pathname}${location.search}` === to) return
    transitionNavigate(to)
  }

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    to: string,
  ) => {
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return
    }
    e.preventDefault()
    go(to)
  }

  const handleCreateWorkspace = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) return
    const created = addWorkspace({
      name: form.name,
      description: form.description,
      isDefault: form.isDefault,
    })
    toast.success(`已创建项目空间「${created.name}」`)
    setCreateOpen(false)
    setMenuOpen(false)
    setForm({ name: '', description: '', isDefault: false })
    transitionNavigate(`/records?workspace=${created.id}`)
  }

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden">
        <div className="pointer-events-auto flex w-full max-w-md items-center gap-2.5">
          {dockItems.length > 0 && (
            <nav
              aria-label="移动端快捷导航"
              className="flex h-16 min-w-0 flex-1 items-center justify-around gap-1 rounded-full border border-border/70 bg-background/72 px-2 py-1.5 shadow-lg backdrop-blur-2xl backdrop-saturate-150"
            >
              {dockItems.map((item) => {
                const active = isNavItemActive(item, location.pathname, currentWorkspaceId)
                return (
                  <button
                    key={item.to}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => go(item.to)}
                    className={cn(
                      'flex h-full min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-full px-2.5 transition-colors outline-none',
                      active
                        ? 'bg-accent font-medium text-foreground shadow-xs'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    <item.icon className="size-[1.125rem] shrink-0" />
                    <span className="max-w-full truncate text-xs leading-none">
                      {item.shortLabel || item.label}
                    </span>
                  </button>
                )
              })}
            </nav>
          )}

          <button
            type="button"
            aria-label={menuOpen ? '关闭菜单' : '打开完整菜单'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="relative flex h-16 min-w-20 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-full border border-border/70 bg-background/72 px-5 text-foreground shadow-lg backdrop-blur-2xl backdrop-saturate-150 transition-colors outline-none hover:bg-accent/80"
          >
            <span className="relative flex items-center justify-center">
              {menuOpen ? (
                <XIcon className="size-[1.125rem] shrink-0" />
              ) : (
                <LayoutGridIcon className="size-[1.125rem] shrink-0" />
              )}
              {!menuOpen && hasHiddenActive && (
                <span
                  aria-hidden="true"
                  className="absolute -top-0.5 -right-1.5 size-1.5 rounded-full bg-info"
                />
              )}
            </span>
            <span className="text-xs leading-none">菜单</span>
          </button>
        </div>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent
          side="bottom"
          showCloseButton
          className="flex max-h-[82svh] flex-col gap-0 rounded-t-3xl border-t border-sidebar-border bg-sidebar/94 p-0 text-sidebar-foreground backdrop-blur-2xl"
        >
          <div
            aria-hidden="true"
            className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-muted-foreground/30"
          />
          <SheetHeader className="flex flex-row items-center gap-2.5 px-4 pt-3 pb-2">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Layers3Icon className="size-4" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col pr-8 text-left leading-tight">
              <SheetTitle className="truncate text-sm font-semibold">
                {settings.siteName}
              </SheetTitle>
              <SheetDescription className="truncate text-xs text-muted-foreground">
                {settings.siteSubtitle}
              </SheetDescription>
            </div>
          </SheetHeader>

          <SidebarSeparator className="mx-0" />

          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto py-1">
            {visibleGroups.map((group) => (
              <SidebarGroup key={group.id}>
                <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {group.items.map((item) => {
                      const active = isNavItemActive(
                        item,
                        location.pathname,
                        currentWorkspaceId,
                      )
                      return (
                        <SidebarMenuItem key={item.to}>
                          <SidebarMenuButton
                            asChild
                            isActive={active}
                            className="transition-colors duration-150"
                          >
                            <NavLink
                              to={item.to}
                              end={item.end}
                              onClick={(e) => handleNavClick(e, item.to)}
                            >
                              <item.icon />
                              <span>{item.label}</span>
                            </NavLink>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      )
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}

            <SidebarGroup>
              <SidebarGroupLabel>项目空间</SidebarGroupLabel>
              <SidebarGroupAction
                title="新建项目空间"
                aria-label="新建项目空间"
                onClick={() => setCreateOpen(true)}
              >
                <PlusIcon />
              </SidebarGroupAction>
              <SidebarGroupContent>
                <SidebarMenu>
                  {workspaces.map((ws) => {
                    const to = `/records?workspace=${ws.id}`
                    const active =
                      location.pathname === '/records' && currentWorkspaceId === ws.id
                    return (
                      <SidebarMenuItem key={ws.id}>
                        <SidebarMenuButton
                          asChild
                          isActive={active}
                          className="transition-colors duration-150"
                        >
                          <NavLink to={to} onClick={(e) => handleNavClick(e, to)}>
                            <FolderIcon />
                            <span>{ws.name}</span>
                          </NavLink>
                        </SidebarMenuButton>
                        <SidebarMenuBadge className="tabular-nums text-muted-foreground">
                          {ws.itemCount}
                        </SidebarMenuBadge>
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarRepoLink className="mt-auto" onNavigate={() => setMenuOpen(false)} />
          </div>

          <SidebarSeparator className="mx-0" />
          <div className="p-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
            <SidebarUserMenu />
          </div>
        </SheetContent>
      </Sheet>

      <Sheet open={createOpen} onOpenChange={setCreateOpen}>
        <SheetContent
          side="bottom"
          className="flex flex-col gap-0 rounded-t-3xl border-t border-border/70 bg-popover p-0"
        >
          <SheetHeader className="px-4 pt-4 pb-3">
            <SheetTitle>新建项目空间</SheetTitle>
            <SheetDescription>创建后将自动跳转至对应视图。</SheetDescription>
          </SheetHeader>
          <form onSubmit={handleCreateWorkspace} className="flex flex-col">
            <div className="px-4 py-3">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="mb-ws-name">空间名称</FieldLabel>
                  <Input
                    id="mb-ws-name"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="例如：增长实验 或 客户端"
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="mb-ws-desc">空间说明</FieldLabel>
                  <Input
                    id="mb-ws-desc"
                    value={form.description}
                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                    placeholder="简述用途与归属团队"
                  />
                </Field>
                <Field
                  orientation="horizontal"
                  className="items-center justify-between rounded-lg border p-3"
                >
                  <div>
                    <FieldLabel htmlFor="mb-ws-default">设为默认空间</FieldLabel>
                    <FieldDescription>新建资源未指定空间时将归入默认空间。</FieldDescription>
                  </div>
                  <Switch
                    id="mb-ws-default"
                    checked={form.isDefault}
                    onCheckedChange={(checked) => setForm((p) => ({ ...p, isDefault: checked }))}
                  />
                </Field>
              </FieldGroup>
            </div>
            <SheetFooter className="flex-row justify-end gap-2 border-t px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                取消
              </Button>
              <Button type="submit">创建空间</Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>
    </>
  )
}
