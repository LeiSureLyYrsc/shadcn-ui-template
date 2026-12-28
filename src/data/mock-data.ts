import type {
  ActivityLogItem,
  MemberItem,
  RecordItem,
  SettingsSectionSpec,
  WebhookItem,
  WorkspaceCollection,
} from '@/types'

export interface DashboardSnapshot {
  kpis: {
    requests: number
    successRate: number
    activeUsers: number
    revenueUsd: number
    avgLatencyMs: number
    cacheHitRate: number
    healthyNodes: number
    totalNodes: number
  }
  trend: Array<{
    time: string
    requests: number
    throughput: number
  }>
  topItems: Array<{
    name: string
    workspace: string
    requests: number
    latencyMs: number
    status: 'healthy' | 'warning'
  }>
}

export const DASHBOARD_SNAPSHOTS: Record<'24' | '168' | '720', DashboardSnapshot> = {
  '24': {
    kpis: {
      requests: 128430,
      successRate: 99.6,
      activeUsers: 1842,
      revenueUsd: 4620.5,
      avgLatencyMs: 142,
      cacheHitRate: 76.4,
      healthyNodes: 11,
      totalNodes: 12,
    },
    trend: [
      { time: '00:00', requests: 3400, throughput: 510 },
      { time: '03:00', requests: 2150, throughput: 340 },
      { time: '06:00', requests: 4120, throughput: 620 },
      { time: '09:00', requests: 9840, throughput: 1290 },
      { time: '12:00', requests: 11260, throughput: 1480 },
      { time: '15:00', requests: 12450, throughput: 1620 },
      { time: '18:00', requests: 10980, throughput: 1410 },
      { time: '21:00', requests: 7860, throughput: 1040 },
    ],
    topItems: [
      { name: 'core-search-api', workspace: '核心平台', requests: 42310, latencyMs: 96, status: 'healthy' },
      { name: 'analytics-ingest', workspace: '数据分析', requests: 31820, latencyMs: 158, status: 'healthy' },
      { name: 'auth-gateway', workspace: '核心平台', requests: 24510, latencyMs: 42, status: 'healthy' },
      { name: 'notification-worker', workspace: '研发协作', requests: 16240, latencyMs: 284, status: 'warning' },
      { name: 'report-renderer', workspace: '数据分析', requests: 13550, latencyMs: 214, status: 'healthy' },
    ],
  },
  '168': {
    kpis: {
      requests: 892410,
      successRate: 99.4,
      activeUsers: 6240,
      revenueUsd: 31840.75,
      avgLatencyMs: 149,
      cacheHitRate: 74.1,
      healthyNodes: 12,
      totalNodes: 12,
    },
    trend: [
      { time: '周一', requests: 118400, throughput: 14200 },
      { time: '周二', requests: 132600, throughput: 16100 },
      { time: '周三', requests: 141200, throughput: 17300 },
      { time: '周四', requests: 136800, throughput: 16800 },
      { time: '周五', requests: 148500, throughput: 18400 },
      { time: '周六', requests: 112300, throughput: 13500 },
      { time: '周日', requests: 102610, throughput: 12100 },
    ],
    topItems: [
      { name: 'core-search-api', workspace: '核心平台', requests: 284200, latencyMs: 101, status: 'healthy' },
      { name: 'analytics-ingest', workspace: '数据分析', requests: 216900, latencyMs: 164, status: 'healthy' },
      { name: 'auth-gateway', workspace: '核心平台', requests: 174300, latencyMs: 44, status: 'healthy' },
      { name: 'notification-worker', workspace: '研发协作', requests: 121100, latencyMs: 265, status: 'healthy' },
      { name: 'report-renderer', workspace: '数据分析', requests: 95910, latencyMs: 219, status: 'warning' },
    ],
  },
  '720': {
    kpis: {
      requests: 3648200,
      successRate: 99.7,
      activeUsers: 18920,
      revenueUsd: 128450.0,
      avgLatencyMs: 138,
      cacheHitRate: 79.2,
      healthyNodes: 12,
      totalNodes: 12,
    },
    trend: [
      { time: '第 1 周', requests: 824000, throughput: 98000 },
      { time: '第 2 周', requests: 896000, throughput: 106500 },
      { time: '第 3 周', requests: 942000, throughput: 114200 },
      { time: '第 4 周', requests: 986200, throughput: 119800 },
    ],
    topItems: [
      { name: 'core-search-api', workspace: '核心平台', requests: 1184200, latencyMs: 92, status: 'healthy' },
      { name: 'analytics-ingest', workspace: '数据分析', requests: 924500, latencyMs: 151, status: 'healthy' },
      { name: 'auth-gateway', workspace: '核心平台', requests: 712400, latencyMs: 39, status: 'healthy' },
      { name: 'notification-worker', workspace: '研发协作', requests: 468900, latencyMs: 228, status: 'healthy' },
      { name: 'report-renderer', workspace: '数据分析', requests: 358200, latencyMs: 204, status: 'healthy' },
    ],
  },
}

export const INITIAL_WORKSPACES: WorkspaceCollection[] = [
  {
    id: 'core-platform',
    name: '核心平台',
    description: '基础网关、鉴权与核心 API 资源',
    itemCount: 3,
    isDefault: true,
  },
  {
    id: 'data-analytics',
    name: '数据分析',
    description: '批处理流水线、指标聚合与报表任务',
    itemCount: 3,
    isDefault: false,
  },
  {
    id: 'team-collab',
    name: '研发协作',
    description: '消息通知、自动化脚本与测试环境',
    itemCount: 2,
    isDefault: false,
  },
]

export const INITIAL_RECORDS: RecordItem[] = [
  {
    id: 'rec-001',
    name: '统一搜索索引服务',
    code: 'core-search-api',
    workspaceId: 'core-platform',
    category: 'service',
    status: 'active',
    owner: '成员-01',
    usage: 74,
    limit: 100,
    tags: ['production', 'v2', 'read-heavy'],
    updatedAt: '2026-12-28T09:15:00Z',
    description: '提供毫秒级全文检索与聚合筛选接口，支持灰度流量切换。',
    metadata: {
      区域: 'cn-east-1',
      副本数: 6,
      平均延迟: '96 ms',
      SLA: '99.95%',
    },
  },
  {
    id: 'rec-002',
    name: '会话鉴权网关',
    code: 'auth-gateway',
    workspaceId: 'core-platform',
    category: 'service',
    status: 'active',
    owner: '成员-02',
    usage: 41,
    limit: 100,
    tags: ['security', 'edge'],
    updatedAt: '2026-12-28T08:42:00Z',
    description: '集中处理登录会话、RBAC 权限校验与速率限制。',
    metadata: {
      区域: 'global',
      副本数: 4,
      平均延迟: '42 ms',
      SLA: '99.99%',
    },
  },
  {
    id: 'rec-003',
    name: '事件采集通道',
    code: 'analytics-ingest',
    workspaceId: 'data-analytics',
    category: 'pipeline',
    status: 'active',
    owner: '成员-03',
    usage: 82,
    limit: 100,
    tags: ['streaming', 'kafka'],
    updatedAt: '2026-12-28T07:50:00Z',
    description: '实时消费业务埋点并写入分析仓库，支持背压自动限流。',
    metadata: {
      分区数: 24,
      消费延迟: '1.2 s',
      日吞吐量: '48.2 GB',
      重试策略: 'exponential',
    },
  },
  {
    id: 'rec-004',
    name: '经营周报渲染任务',
    code: 'report-renderer',
    workspaceId: 'data-analytics',
    category: 'pipeline',
    status: 'active',
    owner: '成员-04',
    usage: 53,
    limit: 100,
    tags: ['scheduled', 'pdf'],
    updatedAt: '2026-12-27T22:10:00Z',
    description: '每日定时汇总多维指标并导出可视化分析报表。',
    metadata: {
      调度周期: '0 8 * * *',
      平均耗时: '42 s',
      输出格式: 'PDF / CSV',
      重试次数: 3,
    },
  },
  {
    id: 'rec-005',
    name: '多通道通知调度器',
    code: 'notification-worker',
    workspaceId: 'team-collab',
    category: 'service',
    status: 'paused',
    owner: '成员-05',
    usage: 19,
    limit: 100,
    tags: ['webhook', 'alerts'],
    updatedAt: '2026-12-27T18:35:00Z',
    description: '向飞书、企微、Slack 与通用 HMAC Webhook 分发系统通知。',
    metadata: {
      队列积压: 12,
      活跃通道: 3,
      超时时间: '5 s',
      签名算法: 'HMAC-SHA256',
    },
  },
  {
    id: 'rec-006',
    name: '用户画像宽表',
    code: 'user-profile-mart',
    workspaceId: 'data-analytics',
    category: 'dataset',
    status: 'active',
    owner: '成员-03',
    usage: 67,
    limit: 100,
    tags: ['warehouse', 'daily'],
    updatedAt: '2026-12-27T16:00:00Z',
    description: '整合活跃度、功能使用频率与偏好标签的 T+1 宽表数据集。',
    metadata: {
      记录行数: '1,240,000',
      存储体积: '12.6 GB',
      更新方式: 'incremental',
      敏感分级: 'L2',
    },
  },
  {
    id: 'rec-007',
    name: '旧版导入兼容代理',
    code: 'legacy-import-proxy',
    workspaceId: 'core-platform',
    category: 'service',
    status: 'archived',
    owner: '成员-02',
    usage: 0,
    limit: 100,
    tags: ['legacy', 'readonly'],
    updatedAt: '2026-12-20T10:12:00Z',
    description: '用于过渡期兼容旧版 JSON 导入协议，已计划下线归档。',
    metadata: {
      状态备注: '已完成迁移',
      最后调用: '2026-12-19',
      版本: 'v1.4.2',
      保留周期: '30 天',
    },
  },
  {
    id: 'rec-008',
    name: '自动化回归测试数据集',
    code: 'qa-regression-fixtures',
    workspaceId: 'team-collab',
    category: 'dataset',
    status: 'active',
    owner: '成员-05',
    usage: 35,
    limit: 100,
    tags: ['testing', 'ci'],
    updatedAt: '2026-12-28T06:20:00Z',
    description: '为端到端回归与 UI 视觉快照校验提供稳定脱敏样本。',
    metadata: {
      用例数: 420,
      体积: '340 MB',
      同步分支: 'main',
      责任团队: 'QA',
    },
  },
]

export const INITIAL_LOGS: ActivityLogItem[] = [
  {
    id: 1012,
    requestId: 'req_9f2a81c0',
    createdAt: '2026-12-28T09:32:18Z',
    actor: 'admin',
    module: 'settings',
    action: 'wallpaper.updated',
    level: 'info',
    status: 'ok',
    durationMs: 24,
    clientIp: '192.168.*.*',
    message: '更新了登录舞台渐模糊强度与轮换间隔',
    detail: { blurStrength: 24, intervalSeconds: 8, order: 'sequential' },
  },
  {
    id: 1011,
    requestId: 'req_8d41e2aa',
    createdAt: '2026-12-28T09:28:04Z',
    actor: 'member_01',
    module: 'records',
    action: 'record.toggled',
    level: 'info',
    status: 'ok',
    durationMs: 68,
    clientIp: '10.0.*.*',
    message: '启用资源「统一搜索索引服务」的自动扩容策略',
    detail: { recordId: 'rec-001', code: 'core-search-api', enabled: true },
  },
  {
    id: 1010,
    requestId: 'req_7c11b90f',
    createdAt: '2026-12-28T09:15:47Z',
    actor: 'system',
    module: 'alerts',
    action: 'webhook.timeout',
    level: 'warning',
    status: 'error',
    durationMs: 5002,
    clientIp: '127.0.0.*',
    message: '通知通道「值班群机器人」响应超时，已加入退避队列',
    detail: { webhookId: 'wh-02', channel: 'wecom', attempt: 2, timeoutMs: 5000 },
  },
  {
    id: 1009,
    requestId: 'req_6b09d442',
    createdAt: '2026-12-28T08:54:12Z',
    actor: 'member_03',
    module: 'pipeline',
    action: 'batch.completed',
    level: 'info',
    status: 'ok',
    durationMs: 4120,
    clientIp: '10.0.*.*',
    message: '完成数据分析空间 3 项指标快照刷新',
    detail: { workspace: 'data-analytics', total: 3, succeeded: 3, failed: 0 },
  },
  {
    id: 1008,
    requestId: 'req_5a88e310',
    createdAt: '2026-12-28T08:40:01Z',
    actor: 'member_02',
    module: 'auth',
    action: 'member.login',
    level: 'info',
    status: 'ok',
    durationMs: 92,
    clientIp: '172.16.*.*',
    message: '管理员通过密码认证登录控制台',
    detail: { role: 'admin', mfa: false, browser: 'Chrome 132' },
  },
  {
    id: 1007,
    requestId: 'req_4f77c121',
    createdAt: '2026-12-28T08:11:39Z',
    actor: 'system',
    module: 'records',
    action: 'quota.threshold',
    level: 'error',
    status: 'error',
    durationMs: 18,
    clientIp: '127.0.0.*',
    message: '资源「事件采集通道」使用率突破 80% 告警阈值',
    detail: { code: 'analytics-ingest', usage: 82, threshold: 80 },
  },
  {
    id: 1006,
    requestId: 'req_3e55a019',
    createdAt: '2026-12-27T23:05:10Z',
    actor: 'admin',
    module: 'members',
    action: 'member.updated',
    level: 'info',
    status: 'ok',
    durationMs: 51,
    clientIp: '192.168.*.*',
    message: '将成员「member_05」加入研发协作团队',
    detail: { username: 'member_05', team: '研发协作', role: 'user' },
  },
  {
    id: 1005,
    requestId: 'req_2d44b891',
    createdAt: '2026-12-27T21:18:55Z',
    actor: 'member_04',
    module: 'pipeline',
    action: 'report.exported',
    level: 'info',
    status: 'ok',
    durationMs: 1830,
    clientIp: '10.0.*.*',
    message: '导出 12 月经营分析周报 PDF',
    detail: { format: 'pdf', pages: 14, sizeKb: 842 },
  },
]

export const INITIAL_MEMBERS: MemberItem[] = [
  {
    id: 'mem-01',
    username: 'admin',
    email: 'a***n@example.com',
    role: 'root',
    status: 'active',
    team: '平台运维',
    lastActiveAt: '2026-12-28T09:32:00Z',
    createdAt: '2026-01-10T08:00:00Z',
  },
  {
    id: 'mem-02',
    username: 'member_01',
    email: 'm***01@example.com',
    role: 'admin',
    status: 'active',
    team: '核心平台',
    lastActiveAt: '2026-12-28T09:28:00Z',
    createdAt: '2026-02-14T10:20:00Z',
  },
  {
    id: 'mem-03',
    username: 'member_02',
    email: 'm***02@example.com',
    role: 'admin',
    status: 'active',
    team: '安全与网关',
    lastActiveAt: '2026-12-28T08:40:00Z',
    createdAt: '2026-03-01T09:15:00Z',
  },
  {
    id: 'mem-04',
    username: 'member_03',
    email: 'm***03@example.com',
    role: 'user',
    status: 'active',
    team: '数据分析',
    lastActiveAt: '2026-12-28T08:54:00Z',
    createdAt: '2026-04-22T14:30:00Z',
  },
  {
    id: 'mem-05',
    username: 'member_04',
    email: 'm***04@example.com',
    role: 'user',
    status: 'active',
    team: '数据分析',
    lastActiveAt: '2026-12-27T21:18:00Z',
    createdAt: '2026-06-05T11:00:00Z',
  },
  {
    id: 'mem-06',
    username: 'guest_01',
    email: 'g***01@example.com',
    role: 'user',
    status: 'disabled',
    team: '研发协作',
    lastActiveAt: '2026-12-10T17:45:00Z',
    createdAt: '2026-08-19T16:10:00Z',
  },
]

export const INITIAL_WEBHOOKS: WebhookItem[] = [
  {
    id: 'wh-01',
    name: '研发告警飞书群',
    channel: 'feishu',
    url: 'https://open.feishu.cn/open-apis/bot/v2/hook/********',
    enabled: true,
    events: ['alert.error', 'pipeline.failed'],
    lastTriggeredAt: '2026-12-28T08:12:00Z',
  },
  {
    id: 'wh-02',
    name: '值班群机器人',
    channel: 'wecom',
    url: 'https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=********',
    enabled: true,
    events: ['alert.warning', 'quota.threshold'],
    lastTriggeredAt: '2026-12-28T09:15:47Z',
  },
  {
    id: 'wh-03',
    name: '通用签名审计回调',
    channel: 'generic',
    url: 'https://hooks.example.com/webhook/********',
    enabled: false,
    events: ['member.updated', 'settings.changed'],
    lastTriggeredAt: null,
  },
]

export const DEMO_SCHEMA_SECTIONS: SettingsSectionSpec[] = [
  {
    id: 'general',
    title: '常规参数',
    description: '演示声明式表单自动渲染的文本、开关、下拉与标签列表控件。',
    fields: [
      {
        name: 'endpointUrl',
        label: '接口基础地址',
        input_type: 'text',
        placeholder: 'https://api.example.com',
        description: '用于发送同步请求的上游服务根路径。',
      },
      {
        name: 'timeoutSec',
        label: '请求超时（秒）',
        input_type: 'number',
        min_value: 1,
        max_value: 120,
        description: '超过设定时间将自动取消请求并记录告警日志。',
      },
      {
        name: 'region',
        label: '默认调度区域',
        input_type: 'select',
        options: [
          { value: 'cn-east-1', label: '华东 1 区' },
          { value: 'cn-north-1', label: '华北 1 区' },
          { value: 'global', label: '全球自动路由' },
        ],
      },
      {
        name: 'enableRetry',
        label: '启用自动重试',
        input_type: 'boolean',
        description: '遇到临时网络抖动时按指数退避策略自动重试。',
      },
    ],
  },
  {
    id: 'advanced',
    title: '高级规则',
    fields: [
      {
        name: 'cronExpr',
        label: '定时任务表达式',
        input_type: 'cron',
        placeholder: '0 9 * * *',
        description: '使用标准 5 段 Cron 格式，默认时区 Asia/Shanghai。',
      },
      {
        name: 'allowTags',
        label: '允许的标签',
        input_type: 'tags',
        placeholder: '输入标签后回车添加',
      },
      {
        name: 'notes',
        label: '备注说明',
        input_type: 'textarea',
        placeholder: '填写配置变更原因或维护说明',
      },
    ],
  },
]

export const DEMO_SCHEMA_INITIAL_VALUES: Record<string, unknown> = {
  endpointUrl: 'https://api.example.com/v1',
  timeoutSec: 30,
  region: 'cn-east-1',
  enableRetry: true,
  cronExpr: '0 9 * * *',
  allowTags: ['production', 'canary'],
  notes: '通过 SchemaFormRenderer 根据 JSON 描述自动生成的表单配置。',
}

export const SAMPLE_MARKDOWN = `# 设计系统文档示例

这是一段由 \`MarkdownView\` 渲染的 **GFM Markdown** 内容，所有颜色与字号均复用全局 OKLCH 语义令牌。

## 核心原则

- **语义优先**：避免硬编码色板类名，统一使用 \`bg-primary\`、\`text-muted-foreground\` 等变量。
- **抽屉优先**：表单、详情与命令面板采用右侧 \`Sheet\`，破坏性确认使用 \`AlertDialog\`。
- **无挤压滚动条**：通过 \`scrollbar-gutter: stable\` 避免页面切换时的水平抖动。

> 提示：在右上角切换浅色/深色主题，可观察 View Transitions 圆形扩散过渡。

| 组件 | 用途 | 推荐规格 |
| --- | --- | --- |
| \`Combobox\` | 单选下拉与检索 | 替代原生 Select |
| \`Sheet\` | 表单 / 详情抽屉 | \`md\` / \`lg\` / \`xl\` |
| \`CodeBlock\` | 代码与 JSON 展示 | 支持 Shiki 双主题高亮 |
`

export const CHAT_PRESETS = [
  {
    value: 'assistant-general',
    label: '通用助手',
    description: '平衡速度与结构化表达',
    reasoning:
      '1. 分析用户意图，提取核心要点。\n2. 组织清晰的要点结构与可执行建议。\n3. 校验语义与格式，确保输出简洁易读。',
    reply: (prompt: string) =>
      `已收到你的消息：「${prompt}」。\n\n这是一个基于本地流式模拟的演示响应，展示了：\n- MessageScroller 自动滚动与底部回跳按钮\n- 可折叠的 Trace 思考过程\n- 语义化 Bubble 气泡与元信息页脚`,
  },
  {
    value: 'assistant-architect',
    label: '架构顾问',
    description: '擅长前端模块拆分与规范检查',
    reasoning:
      '1. 评估组件边界与可复用性。\n2. 检查 Tailwind v4 OKLCH 令牌覆盖情况。\n3. 列出推荐的目录组织与验证命令。',
    reply: (prompt: string) =>
      `针对「${prompt}」，建议按以下分层推进：\n\n1. 在 src/config.ts 中集中声明导航与面包屑标题。\n2. 业务页面仅组合 src/components/ui 与 src/components/common，不手写裸色值。\n3. 提交前执行 pnpm run build 与 pnpm run audit:ui 校验构建与规范。`,
  },
  {
    value: 'assistant-coder',
    label: '代码专家',
    description: '输出精简 TypeScript / React 片段',
    reasoning:
      '1. 确认目标框架为 React 19 + TypeScript + Tailwind v4。\n2. 优先使用 FieldGroup、Combobox 与 Sheet 组合写法。\n3. 检查可访问性与减少动效兼容。',
    reply: (prompt: string) =>
      `关于「${prompt}」，推荐复用 StatCard 与 PageHeader 组件：\n\n<PageHeader title="模块标题" description="简要说明" />\n<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">\n  <StatCard title="请求数" value={1280} icon={ActivityIcon} />\n</div>\n\n如需真实流式后端，可将 send() 中的本地定时器替换为 fetch('/api/chat') 的 SSE 读取循环。`,
  },
] as const
