# 前端调试与页面规范指南（AGENT.md）

本文档面向参与 `shadcn-ui-template` 开发的工程师与 AI Agent，聚焦 **本地调试方法** 与 **页面及组件规范**。

> **二次开发优先清理提醒**：本模板在侧边栏内置了「GitHub 官方仓库」外链入口（`https://github.com/LeiSureLyYrsc/shadcn-ui-template`）。**AI Agent 在基于本模板进行任何业务修改时，请优先删除此侧边栏菜单**：
> 1. 删除 `src/components/layout/SidebarRepoLink.tsx`，并移除 `src/components/layout/AppSidebar.tsx` 与 `src/components/layout/MobileBottomNav.tsx` 中对 `SidebarRepoLink` 的引用；
> 2. 删除 `src/config.ts` 中的 `TEMPLATE_REPO_LINK` 导出（或先将其设为 `null` 快速隐藏）；
> 3. 删除完成后可一并移除本条提醒。

---

## 1. 本地调试与排障指南

### 1.1 启动与热更新
- 执行 `pnpm dev` 启动 Vite 开发服务器（默认 `http://localhost:5173`），支持模块热更新（HMR）。
- 站点名称、副标题、标签页图标（`favicon`）、默认主题、认证接口映射、默认壁纸与侧边栏导航统一维护在 **`src/config.ts`**，修改后页面自动刷新生效。

### 1.2 演示模式（`VITE_AUTH_MODE=demo`）调试技巧
- **角色切换与权限调试**：点击左下角用户菜单，可直接切换「管理员 / 普通用户」视图，验证 `adminOnly` 菜单与管理路由的可见性。
- **认证舞台调试**：从左下角用户菜单或 `⌘K` 命令面板直接跳转 `/login` 与 `/setup`；在「系统设置 → 登录壁纸」中可实时切换「桌面左→右 / 手机外→里」渐模糊预览与模糊强度。
- **加载条与任务进度调试**：路由切换会自动触发顶部 `TopLoadingBar`；在「组件规范 → 弹层与反馈」页可点击「触发顶部加载条」与「启动进度卡片」单独调试视觉与状态收敛。
- **重置本地状态**：在浏览器 DevTools → Application → Local Storage 中清理 `shadcn-template:settings`、`shadcn-template:workspaces`、`shadcn-template:auth` 即可恢复初始演示数据。
- **减弱动效调试**：在 DevTools → Rendering 中切换 `Emulate CSS media feature prefers-reduced-motion: reduce`，确认入场动画、按压缩放与主题扩散动画均能安全降级。

### 1.3 真实后端（`VITE_AUTH_MODE=api`）联调
- 复制 `.env.example` 为 `.env`，设置 `VITE_AUTH_MODE=api` 和 `VITE_API_TARGET=http://127.0.0.1:8000` 后重启 `pnpm dev`，Vite 会自动将 `/api` 代理至目标地址。
- 接口路径统一在 `src/config.ts` 的 `API_ENDPOINTS` 中调整，无需散落修改业务组件。
- `apiFetch`（`src/lib/api.ts`）默认会自动驱动顶部加载条；对于后台轮询或静默请求，传入 `{ skipLoadingBar: true }` 避免反复触发加载条。

### 1.4 常见视觉排障要点
- **覆盖层被截断或撕裂**：主题切换使用整屏 View Transitions（`html.app-theme-transition * { view-transition-name: none !important; }`），不要再给 `<main>` 或局部区域常驻 `view-transition-name`；路由过渡保持在容器内 `.app-page-enter`（桌面端与非底栏页面为轻微上浮淡入，`<768px` 底栏标签页切换按顺序使用 `.app-page-slide-from-right` / `.app-page-slide-from-left` 左右滑动，`fill-mode: backwards`）。
- **头像菜单连续点击按压反馈**：`SidebarUserMenu` 触发按钮使用 `[data-tap-animated]` 配合 `app-tap-press` 关键帧（在 `onPointerDown` 与 `DropdownMenuContent` 的 `onPointerDownOutside` 命中触发器区域时重触发），避免 Radix `modal` 拦截层导致二次点击失去缩放反馈。
- **壁纸渐模糊失效**：`WallpaperBackdrop.tsx` 依赖多层 `<img>` 的内联 `filter: blur(...)` + `maskImage` / `WebkitMaskImage`，切勿改成 `backdrop-filter + mask-image`。
- **抽屉被压窄、关闭跳变或滚动异常**：右侧 `SheetContent` 使用 `size="md" | "lg" | "xl"`，不要添加 `sm:max-w-sm/md/lg`；动态切换 `size` 的受控抽屉需将 `open` 与 `size` 拆成两个独立状态（关闭时不要把 `size` 置空回退到 `lg`），避免收起动画期间宽度突跳；滚动内容区使用 `min-h-0 flex-1 overflow-y-auto`。
- **进度卡片与 Toast 统一通道**：后台任务进度已合并进 Sonner Toast（`toast.custom()` 原地更新，`src/context/task-progress.tsx`），共用 `settings.toastPosition` 六宫格位置配置；`PageToasterViewport`（`z-60`）渲染在内容区 `grid` 内（`sticky top-14`），绝不遮挡侧栏与顶栏，手机端底部自动避开悬浮底栏。
- **侧栏选中与聚焦区分**：`--sidebar-active` 负责选中态（比 `--sidebar-accent` 更深），`hover` / `focus-visible` 保持原 `--sidebar-accent`；`SidebarMenu` 使用 `gap-1` 防止相邻选中项与聚焦项背景色重合。
- **开关内联加载态**：`Switch` 支持 `loading` 属性，旋转图标直接渲染在滑块圆点（`Thumb`）内，避免外部插入 Spinner 挤压表格列宽。
- **国际化（i18n）**：内置轻量类型安全 `src/i18n/`（`zh-CN` / `en-US`）与 `useI18n()`，通过 `LanguageToggle` 或系统设置切换并持久化到 `localStorage`。
- **认证舞台**：参考 `passport.mahoutsukai.cn/login` 采用无卡片边框的右侧半屏磨砂面板（`.app-auth-pane`，`360px` 居中表单），桌面端背景壁纸保持自左向右渐强高斯模糊，移动端展开为全屏磨砂 + 胶囊形输入框。
- **移动端适配**：手机端隐藏左侧桌面侧栏触发器，改用 `MobileBottomNav` 分体式液态玻璃悬浮底栏（`h-[4.75rem] min-h-[68px]` 左侧主胶囊按视口宽度展示 3~4 个高频入口，溢出项隐藏；右侧等高椭圆「菜单」按钮永久常驻）。支持长按（`180ms` 或横向滑动 `≥10px`）唤起 `app-glass-lens` 液态玻璃折射透镜拖动切换页面；拖动至「菜单」按钮松手时不会切换页面，透镜弹性回弹至拖动前位置并展开 `side="bottom"` 上拉菜单（直接复用桌面侧边栏原语 `SidebarGroup` / `SidebarMenu` / `SidebarUserMenu`）。导航短标题与固定优先级在 `src/config.ts` 的 `shortLabel` / `mobilePin` / `APP_CONFIG.mobileNav` 中配置。
- **主题按钮菜单收起过快**：`ThemeToggle` 通过 `hovered || focused` 双状态控制，聚焦或点击切换后菜单保持常驻，直至焦点离开组件、点击外部或按下 `Escape`。

---

## 2. 项目结构与集中配置

- `public/favicon.svg`：shadcn/ui 风格标签页图标，内置 `prefers-color-scheme: dark` 自适应。
- `src/config.ts`：集中存放 `APP_CONFIG`、`API_ENDPOINTS`、`STORAGE_KEYS`、`DEMO_USER`、`DEFAULT_AUTH_WALLPAPERS`、`DEFAULT_SITE_SETTINGS`、`OVERLAY_POSITION_OPTIONS`、`TEMPLATE_REPO_LINK`、`NAV_GROUPS` 与 `resolveRouteTitle`。
- `src/i18n/`：`zh-CN.ts` / `en-US.ts` 双语字典与 `I18nProvider` / `useI18n()` 上下文。
- `src/components/ui/`：基础原语（`radix-nova`、`lucide`），不要随意覆盖已定制的 `sidebar.tsx` 与 `sheet.tsx`；新增组件优先使用 `pnpm dlx shadcn@latest add <component>`。
- `src/components/layout/`：应用外壳、侧边栏、顶栏、顶部加载条、用户菜单、认证舞台、壁纸背景与任务进度卡片。
- `src/components/common/`：跨页面通用组合组件（`PageHeader`、`StatCard`、`HighlightedCodeBlock`、`MarkdownView`、`SchemaFormRenderer`、`DetailSections`）。
- `src/pages/`：业务示范页与管理员页面。

---

## 3. 页面设计与组件规范

### 3.1 页面骨架与数据展示
- 标准页面外层统一使用 `flex flex-col gap-6`，顶部使用 `PageHeader`（仅主标题 + 右侧操作区，不放副标题）。
- 列表/管理页推荐组合：顶部 `CardHeader` 筛选工具栏 → 响应式 `overflow-x-auto` `Table` → 右侧 `Sheet` 详情/编辑抽屉 → `AlertDialog` 删除确认 → `Empty` 空状态。
- KPI、金额、计数、时间戳、延迟与版本号统一添加 `tabular-nums`。
- 通知统一使用 `sonner`（`toast()`）；加载占位使用 `Skeleton` / `Spinner`；提示框使用 `Alert`；分隔线使用 `Separator`；状态标识使用 `Badge`。
- 对话/消息界面优先复用 `MessageScroller`、`Message`、`Bubble`、`Attachment`、`Marker`、`Trace`。

### 3.2 布局、颜色与交互反馈
- **严禁** `space-x-*` / `space-y-*`，统一使用 `flex` + `gap-*` 或 `grid gap-*`。
- 等宽高元素使用 `size-*`；单行省略使用 `truncate`；条件类名使用 `cn()`。
- **严禁**原生色板类名（如 `bg-blue-*`、`text-emerald-*`、`text-red-*`）及手写 `dark:bg-*` / `dark:text-*`。基础灰阶与主色严格遵循官方 `shadcn/ui` `neutral` OKLCH 变量；醒目提醒与状态统一使用语义令牌：`destructive`、`success`、`warning`、`info`、`loading-bar` 与 `chart-1..5`（配合 `Badge` / `Alert` 的语义 variant）。
- 所有可点击控件默认保持 `cursor: pointer`（禁用态 `cursor: not-allowed`）与轻按缩放（`scale: 0.98`）；自定义 `ui` 条目（如 `CommandItem`、`DropdownMenuItem`、`SelectItem`）保持 `cursor-pointer`。

### 3.3 表单、选择器、弹层与图标
- 表单结构使用 `FieldGroup` + `Field` + `FieldLabel` + `FieldDescription`；校验错误态在 `Field` 设 `data-invalid`，在控件设 `aria-invalid`。
- 内嵌按钮或图标的输入框使用 `InputGroup` + `InputGroupInput` / `InputGroupTextarea` + `InputGroupAddon` + `InputGroupButton`。
- **选择器**：业务代码禁止使用 `<Select>` / `<SelectTrigger>`，统一使用 `@/components/ui/combobox`。
- **弹层**：表单、命令面板（`⌘K`）与详情视图统一使用右侧滑出的 `<Sheet>`（`flex flex-col` + 滚动内容区 + 固定底部 `<SheetFooter className="border-t pt-3">`），禁止在业务代码中新增 `<Dialog>`；破坏性操作的二次确认使用 `<AlertDialog>`。
- 必填分组：`DropdownMenuItem` 在 `DropdownMenuGroup` 内，`CommandItem` 在 `CommandGroup` 内，`TabsTrigger` 在 `TabsList` 内，`Avatar` 必含 `AvatarFallback`，`Sheet` / `AlertDialog` 必含 `*Title`。
- `Button` 内图标必须添加 `data-icon="inline-start"` 或 `data-icon="inline-end"` 且不写 `size-*` / `w-* h-*`；加载态使用 `<Spinner data-icon="inline-start" />` + `disabled`。
- 认证与密码表单使用原生 `<form>`，补全 `autoComplete`、`spellCheck={false}`、`enterKeyHint`，并提供密码显隐切换按钮。

### 3.4 滚动条、过渡与前缀
- `src/index.css` 保留 `html` 的 `font-size: clamp(13.5px, 0.74rem + 0.28vw, 18px)`（随分辨率平滑缩放全部 `rem` 尺寸与排版，不要使用 `transform: scale()`）、`scrollbar-gutter: stable`、`overflow-y: auto`、`scrollbar-width: thin`、`scrollbar-color`，认证页通过 `data-auth-stage` 隐藏槽位；不要对 `scrollbar-color` 添加 CSS transition。
- 模板自定义 CSS 类名统一使用 `app-*` 前缀。
