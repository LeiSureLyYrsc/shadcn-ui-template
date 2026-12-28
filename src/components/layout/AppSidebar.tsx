import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { FolderIcon, Layers3Icon, PlusIcon } from 'lucide-react'
import { toast } from 'sonner'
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
import { SidebarUserMenu } from '@/components/layout/SidebarUserMenu'
import { NAV_GROUPS } from '@/config'
import { useAppSettings } from '@/context/app-settings'
import { useAuth } from '@/context/auth'
import { useTransitionNavigate } from '@/lib/view-transition'

export function AppSidebar() {
  const { isMobile } = useSidebar()
  const location = useLocation()
  const { user } = useAuth()
  const { settings, workspaces, addWorkspace } = useAppSettings()
  const transitionNavigate = useTransitionNavigate()
  const [createOpen, setCreateOpen] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', isDefault: false })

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
    if (`${location.pathname}${location.search}` === to) {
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
    toast.success(`已创建项目空间「${created.name}」`)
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
                <div className="grid flex-1 text-left text-sm leading-tight transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none group-data-[collapsible=icon]:pointer-events-none group-data-[collapsible=icon]:-translate-x-1.5 group-data-[collapsible=icon]:opacity-0">
                  <span className="truncate font-semibold">{settings.siteName}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    {settings.siteSubtitle}
                  </span>
                </div>
              </NavLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        {NAV_GROUPS.filter((group) => !group.adminOnly || isAdmin).map((group) => (
          <SidebarGroup key={group.id}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items
                  .filter((item) => !item.adminOnly || isAdmin)
                  .map((item) => {
                    const active = item.end
                      ? location.pathname === item.to
                      : location.pathname === item.to ||
                        location.pathname.startsWith(`${item.to}/`)
                    return (
                      <SidebarMenuItem key={item.to}>
                        <SidebarMenuButton
                          asChild
                          isActive={active && !(item.to === '/records' && currentWorkspaceId)}
                          tooltip={item.label}
                          className="transition-colors duration-150"
                        >
                          <NavLink
                            to={item.to}
                            end={item.end}
                            onClick={(e) => handleNavClick(e, item.to)}
                          >
                            <item.icon />
                            <span className="transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none group-data-[collapsible=icon]:-translate-x-1.5 group-data-[collapsible=icon]:opacity-0">
                              {item.label}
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
        <SidebarUserMenu />
      </SidebarFooter>
      <SidebarRail />

      <Sheet open={createOpen} onOpenChange={setCreateOpen}>
        <SheetContent size="md" className="flex flex-col">
          <SheetHeader>
            <SheetTitle>新建项目空间</SheetTitle>
            <SheetDescription>
              创建后会出现在侧边栏「项目空间」中，并自动跳转至对应视图。
            </SheetDescription>
          </SheetHeader>
          <form onSubmit={handleCreateWorkspace} className="flex min-h-0 flex-1 flex-col">
            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="sb-ws-name">空间名称</FieldLabel>
                  <Input
                    id="sb-ws-name"
                    value={form.name}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    placeholder="例如：增长实验 或 客户端"
                    required
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="sb-ws-desc">空间说明</FieldLabel>
                  <Input
                    id="sb-ws-desc"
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
                    <FieldLabel htmlFor="sb-ws-default">设为默认空间</FieldLabel>
                    <FieldDescription>新建资源未指定空间时将归入默认空间。</FieldDescription>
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
                取消
              </Button>
              <Button type="submit">创建空间</Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>
    </Sidebar>
  )
}
