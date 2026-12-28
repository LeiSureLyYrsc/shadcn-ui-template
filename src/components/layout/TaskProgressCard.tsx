import { useEffect, useState } from 'react'
import { CheckCircle2Icon, XCircleIcon, XIcon } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/utils'
import type { OverlayPosition, TaskProgressItem } from '@/types'

const POSITION_CLASSES: Record<OverlayPosition, string> = {
  'top-left': 'top-0 left-0',
  'top-center': 'top-0 left-1/2 -translate-x-1/2',
  'top-right': 'top-0 right-0',
  'bottom-left': 'bottom-0 left-0',
  'bottom-center': 'bottom-0 left-1/2 -translate-x-1/2',
  'bottom-right': 'bottom-0 right-0',
}

export function useTaskEventSource(streamUrl: string | null) {
  const [task, setTask] = useState<TaskProgressItem | null>(null)

  useEffect(() => {
    if (!streamUrl) {
      setTask(null)
      return
    }
    const es = new EventSource(streamUrl, { withCredentials: true })
    es.onmessage = (ev) => {
      try {
        const parsed = JSON.parse(ev.data) as TaskProgressItem
        setTask(parsed)
        if (parsed.status !== 'running') {
          es.close()
        }
      } catch {
        // ignore malformed chunk
      }
    }
    es.onerror = () => {
      es.close()
    }
    return () => es.close()
  }, [streamUrl])

  return task
}

export function TaskProgressCard({
  task,
  position = 'bottom-left',
  onClose,
}: {
  task: TaskProgressItem | null
  position?: OverlayPosition
  onClose: () => void
}) {
  if (!task) return null
  const pct = task.total > 0 ? Math.round((task.done / task.total) * 100) : 100

  return (
    <div
      className={cn(
        'pointer-events-auto absolute w-80 max-w-full',
        POSITION_CLASSES[position],
      )}
    >
      <Card className="shadow-lg">
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
          <CardTitle className="flex min-w-0 items-center gap-2 text-sm">
            {task.status === 'running' ? (
              <Spinner />
            ) : task.status === 'completed' ? (
              <CheckCircle2Icon className="shrink-0 text-success" />
            ) : (
              <XCircleIcon className="shrink-0 text-destructive" />
            )}
            <span className="truncate">{task.title}</span>
          </CardTitle>
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="关闭任务卡片">
            <XIcon />
          </Button>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <Progress value={pct} />
          <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
            <span>
              {task.done} / {task.total}
            </span>
            <div className="flex items-center gap-1.5">
              <Badge variant="success">成功 {task.succeeded}</Badge>
              {task.failed > 0 && <Badge variant="destructive">失败 {task.failed}</Badge>}
            </div>
          </div>
          {task.error && (
            <p className="text-xs text-destructive">{task.error}</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
