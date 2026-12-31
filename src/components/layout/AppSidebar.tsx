import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { ChevronRightIcon, FolderIcon, Layers3Icon, PlusIcon } from 'lucide-react'
import { toast } from 'sonner'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  SidebarSeparator,
  useSidebar,
} from '@/components/ui/sidebar'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { SidebarRepoLink } from '@/components/layout/SidebarRepoLink'
import { ChangePasswordSheet, SidebarUserMenu } from '@/components/layout/SidebarUserMenu'
import { NAV_GROUPS, resolveActiveSubPageHash } from '@/config'
import { useAppSettings } from '@/context/app-settings'
import { useAuth } from '@/context/auth'
import { useI18n } from '@/i18n'
import { cn } from '@/lib/utils'
import { useTransitionNavigate } from '@/lib/view-transition'

export function AppSidebar() {
  const { isMobile, state } = useSidebar()
  const location = useLocation()
  const { user } = useAuth()
  const { settings, workspaces, addWorkspace } = useAppSettings()
  const { t } = useI18n()
  const transitionNavigate = useTransitionNavigate()
  const [passwordOpen, setPasswordOpen] = useState(false)
  const [createOpen, setCreateOpen] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', isDefault: false })

  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {}
    for (const group of NAV_GROUPS) {
      for (const item of group.items) {
        if (item.collapsible && item.subPages?.length) {
          const matched = item.end
            ? location.pathname === item.to
            : location.pathname === item.to ||
              location.pathname.startsWith(`${item.to}/`)
          if (matched) initial[item.to] = true
        }
      }
    }
    return initial
  })

  useEffect(() => {
    setOpenMenus((prev) => {
      let changed = false
      const next = { ...prev }
      for (const group of NAV_GROUPS) {
        for (const item of group.items) {
          if (item.collapsible && item.subPages?.length) {
            const matched = item.end
              ? location.pathname === item.to
              : location.pathname === item.to ||
                location.pathname.startsWith(`${item.to}/`)
            if (matched && !prev[item.to]) {
              next[item.to] = true
              changed = true
            }
          }
        }
      }
      return changed ? next : prev
    })
  }, [location.pathname])

  const isAdmin = user?.role === 'admin' || user?.role === 'root'
  const currentWorkspaceId = new URLSearchParams(location.search).get('workspace')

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
    if (`${location.pathname}${location.search}${location.hash}` === to) {
      return
    }
    e.preventDefault()
    transitionNavigate(to)
  }

  const handleCreateWorkspace = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) return
    const created = addWorkspace({
      name: form.name,
      description: form.description,
      isDefault: form.isDefault,
    })
    toast.success(t('sidebar.wsCreated', { name: created.name }))
    setCreateOpen(false)
    setForm({ name: '', description: '', isDefault: false })
    transitionNavigate(`/records?workspace=${created.id}`)
  }

  if (isMobile) {
    return null
  }

  return (
    <Sidebar collapsible="icon" variant="sidebar">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild className="transition-colors duration-150">
              <NavLink to="/" onClick={(e) => handleNavClick(e, '/')}>
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <Layers3Icon />
                </div>
                <span className="truncate text-sm font-semibold transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none group-data-[collapsible=icon]:pointer-events-none group-data-[collapsible=icon]:-translate-x-1.5 group-data-[collapsible=icon]:opacity-0">
                  {settings.siteName}
                </span>
              </NavLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {NAV_GROUPS.filter((group) => !group.adminOnly || isAdmin).map((group) => (
          <SidebarGroup key={group.id}>
            <SidebarGroupLabel>{t(group.labelKey)}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items
                  .filter((item) => !item.adminOnly || isAdmin)
                  .map((item) => {
                    const label = t(item.labelKey)
                    const active = item.end
                      ? location.pathname === item.to
                      : location.pathname === item.to ||
                        location.pathname.startsWith(`${item.to}/`)

                    if (item.collapsible && item.subPages?.length) {
                      const activeSubHash = resolveActiveSubPageHash(
                        item,
                        location.pathname,
                        location.hash,
                      )
                      const isOpen = Boolean(openMenus[item.to])

                      if (state === 'collapsed') {
                        return (
                          <SidebarMenuItem key={item.to}>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <SidebarMenuButton
                                  isActive={active}
                                  className="transition-colors duration-150"
                                  aria-label={label}
                                >
                                  <item.icon />
                                  <span className="truncate">{label}</span>
                                </SidebarMenuButton>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent
                                side="right"
                                align="start"
                                sideOffset={8}
                                className="min-w-44"
                              >
                                <DropdownMenuLabel>{label}</DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuGroup>
                                  {item.subPages.map((sub) => {
                                    const subTarget = `${item.to}#${sub.hash}`
                                    const isSubActive = activeSubHash === sub.hash
                                    return (
                                      <DropdownMenuItem
                                        key={subTarget}
                                        className={cn(
                                          isSubActive &&
                                            'bg-surface-selected font-medium text-surface-selected-foreground',
                                        )}
                                        onSelect={() => transitionNavigate(subTarget)}
                                      >
                                        <span className="truncate">{t(sub.labelKey)}</span>
                                      </DropdownMenuItem>
                                    )
                                  })}
                                </DropdownMenuGroup>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </SidebarMenuItem>
                        )
                      }

                      return (
                        <Collapsible
                          key={item.to}
                          asChild
                          open={isOpen}
                          onOpenChange={(nextOpen) =>
                            setOpenMenus((prev) => ({ ...prev, [item.to]: nextOpen }))
                          }
                          className="group/collapsible"
                        >
                          <SidebarMenuItem>
                            <CollapsibleTrigger asChild>
                              <SidebarMenuButton
                                isActive={active && !isOpen}
                                tooltip={label}
                                className={cn(
                                  'transition-colors duration-150',
                                  active &&
                                    isOpen &&
                                    'font-medium text-sidebar-accent-foreground',
                                )}
                              >
                                <item.icon />
                                <span className="truncate transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none group-data-[collapsible=icon]:-translate-x-1.5 group-data-[collapsible=icon]:opacity-0">
                                  {label}
                                </span>
                                <ChevronRightIcon className="ml-auto size-4 shrink-0 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90 group-data-[collapsible=icon]:hidden" />
                              </SidebarMenuButton>
                            </CollapsibleTrigger>
                            <CollapsibleContent className="app-collapsible-content">
                              <SidebarMenuSub>
                                {item.subPages.map((sub) => {
                                  const subTarget = `${item.to}#${sub.hash}`
                                  const isSubActive = activeSubHash === sub.hash
                                  return (
                                    <SidebarMenuSubItem key={subTarget}>
                                      <SidebarMenuSubButton asChild isActive={isSubActive}>
                                        <NavLink
                                          to={subTarget}
                                          onClick={(e) => handleNavClick(e, subTarget)}
                                        >
                                          <span>{t(sub.labelKey)}</span>
                                        </NavLink>
                                      </SidebarMenuSubButton>
                                    </SidebarMenuSubItem>
                                  )
                                })}
                              </SidebarMenuSub>
                            </CollapsibleContent>
                          </SidebarMenuItem>
                        </Collapsible>
                      )
                    }

                    return (
                      <SidebarMenuItem key={item.to}>
                        <SidebarMenuButton
                          asChild
                          isActive={active && !(item.to === '/records' && currentWorkspaceId)}
                          tooltip={label}
                          className="transition-colors duration-150"
                        >
                          <NavLink
                            to={item.to}
                            end={item.end}
                            onClick={(e) => handleNavClick(e, item.to)}
                          >
                            <item.icon />
                            <span className="transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none group-data-[collapsible=icon]:-translate-x-1.5 group-data-[collapsible=icon]:opacity-0">
                              {label}
                            </span>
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
          <SidebarGroupLabel>{t('sidebar.workspaces')}</SidebarGroupLabel>
          <SidebarGroupAction
            title={t('sidebar.createWorkspace')}
            aria-label={t('sidebar.createWorkspace')}
            onClick={() => setCreateOpen(true)}
          >
            <PlusIcon />
          </SidebarGroupAction>
          <SidebarGroupContent>
            <SidebarMenu>
              {workspaces.map((ws) => {
                const to = `/records?workspace=${ws.id}`
                const active = location.pathname === '/records' && currentWorkspaceId === ws.id
                return (
                  <SidebarMenuItem key={ws.id}>
                    <SidebarMenuButton
                      asChild
                      isActive={active}
                      tooltip={`${ws.name} · ${ws.description}`}
                      className="transition-colors duration-150"
                    >
                      <NavLink to={to} onClick={(e) => handleNavClick(e, to)}>
                        <FolderIcon />
                        <span className="transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none group-data-[collapsible=icon]:-translate-x-1.5 group-data-[collapsible=icon]:opacity-0">
                          {ws.name}
                        </span>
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

        <SidebarRepoLink className="mt-auto" />
      </SidebarContent>

      <SidebarSeparator className="mx-0 transition-opacity duration-200" />
      <SidebarFooter>
        <SidebarUserMenu onChangePassword={() => setPasswordOpen(true)} />
      </SidebarFooter>
      <SidebarRail />

      <ChangePasswordSheet open={passwordOpen} onOpenChange={setPasswordOpen} />

      <Sheet open={createOpen} onOpenChange={setCreateOpen}>
        <SheetContent size="md" className="flex flex-col">
          <SheetHeader>
            <SheetTitle>{t('sidebar.createWorkspace')}</SheetTitle>
            <SheetDescription>{t('sidebar.createWorkspaceDesc')}</SheetDescription>
          </SheetHeader>
          <form onSubmit={handleCreateWorkspace} className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="sb-ws-name">{t('sidebar.wsName')}</FieldLabel>
                  <Input
                    id="sb-ws-name"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder={t('sidebar.wsNamePlaceholder')}
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="sb-ws-desc">{t('sidebar.wsDesc')}</FieldLabel>
                  <Input
                    id="sb-ws-desc"
                    value={form.description}
                    onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                    placeholder={t('sidebar.wsDescPlaceholder')}
                  />
                </Field>
                <Field
                  orientation="horizontal"
                  className="items-center justify-between rounded-lg border p-3"
                >
                  <div>
                    <FieldLabel htmlFor="sb-ws-default">{t('sidebar.wsDefault')}</FieldLabel>
                    <FieldDescription>{t('sidebar.wsDefaultDesc')}</FieldDescription>
                  </div>
                  <Switch
                    id="sb-ws-default"
                    checked={form.isDefault}
                    onCheckedChange={(checked) => setForm((p) => ({ ...p, isDefault: checked }))}
                  />
                </Field>
              </FieldGroup>
            </div>
            <SheetFooter className="flex-row justify-end gap-2 border-t pt-3">
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button type="submit">{t('sidebar.wsSubmit')}</Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>
    </Sidebar>
  )
}
