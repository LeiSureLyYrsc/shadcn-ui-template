import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { SearchIcon } from 'lucide-react'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Separator } from '@/components/ui/separator'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { ThemeToggle } from '@/components/theme-toggle'
import { NAV_GROUPS, resolveRouteTitle } from '@/config'
import { useAppSettings } from '@/context/app-settings'
import { useAuth } from '@/context/auth'
import { useTaskProgress } from '@/context/task-progress'
import { useTransitionNavigate } from '@/lib/view-transition'

export function TopBar() {
  const { user } = useAuth()
  const { settings, workspaces } = useAppSettings()
  const { startDemoTask } = useTaskProgress()
  const location = useLocation()
  const transitionNavigate = useTransitionNavigate()
  const [cmdOpen, setCmdOpen] = useState(false)
  const isAdmin = user?.role === 'admin' || user?.role === 'root'

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCmdOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const title = resolveRouteTitle(location.pathname, location.search, workspaces)

  const go = (path: string) => {
    setCmdOpen(false)
    transitionNavigate(path)
  }

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-4 border-b bg-background/95 px-4 backdrop-blur transition-colors duration-200">
      <div className="flex min-w-0 items-center gap-2">
        <SidebarTrigger className="hidden md:inline-flex" />
        <Separator orientation="vertical" className="hidden h-5 md:block" />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <span className="text-muted-foreground">{settings.siteName}</span>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          aria-label="快速跳转"
          onClick={() => setCmdOpen(true)}
          className="sm:hidden"
        >
          <SearchIcon />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCmdOpen(true)}
          className="hidden gap-2 sm:flex"
        >
          <SearchIcon data-icon="inline-start" />
          <span className="text-muted-foreground">快速跳转</span>
          <Badge variant="secondary" className="font-mono text-xs">
            ⌘K
          </Badge>
        </Button>
        {settings.statusBadgeText && (
          <Badge variant="outline" className="hidden gap-1.5 sm:flex">
            <span className="app-status-pulse size-1.5 rounded-full bg-success" />
            <span>{settings.statusBadgeText}</span>
          </Badge>
        )}
        <ThemeToggle />
      </div>

      <Sheet open={cmdOpen} onOpenChange={setCmdOpen}>
        <SheetContent size="md" className="flex flex-col p-0">
          <SheetHeader className="border-b px-4 py-3">
            <SheetTitle>快速跳转</SheetTitle>
            <SheetDescription>搜索页面、项目空间或快捷操作</SheetDescription>
          </SheetHeader>
          <Command className="min-h-0 flex-1 rounded-none!">
            <CommandInput placeholder="输入关键字搜索..." />
            <CommandList className="max-h-none flex-1">
              <CommandEmpty>未找到匹配项</CommandEmpty>
              {NAV_GROUPS.filter((group) => !group.adminOnly || isAdmin).map((group) => (
                <CommandGroup key={group.id} heading={group.label}>
                  {group.items
                    .filter((item) => !item.adminOnly || isAdmin)
                    .map((item) => (
                      <CommandItem
                        key={item.to}
                        value={[item.label, item.description ?? '', ...(item.keywords ?? [])].join(' ')}
                        onSelect={() => go(item.to)}
                      >
                        <item.icon />
                        <span>{item.label}</span>
                      </CommandItem>
                    ))}
                </CommandGroup>
              ))}
              {workspaces.length > 0 && (
                <CommandGroup heading="项目空间">
                  {workspaces.map((ws) => (
                    <CommandItem
                      key={ws.id}
                      value={`${ws.name} ${ws.description}`}
                      onSelect={() => go(`/records?workspace=${ws.id}`)}
                    >
                      {ws.name}
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              <CommandGroup heading="快捷操作">
                <CommandItem
                  onSelect={() => {
                    setCmdOpen(false)
                    startDemoTask('演示后台任务进度', 5)
                  }}
                >
                  运行示例后台任务
                </CommandItem>
                <CommandItem onSelect={() => go('/login')}>预览登录页</CommandItem>
                <CommandItem onSelect={() => go('/setup')}>预览初始化页</CommandItem>
              </CommandGroup>
            </CommandList>
          </Command>
        </SheetContent>
      </Sheet>
    </header>
  )
}
