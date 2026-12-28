import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { TaskProgressCard } from '@/components/layout/TaskProgressCard'
import { useAppSettings } from '@/context/app-settings'
import type { TaskProgressItem } from '@/types'

interface TaskProgressContextValue {
  task: TaskProgressItem | null
  setTask: (task: TaskProgressItem | null) => void
  startDemoTask: (title?: string, totalSteps?: number) => void
  dismissTask: () => void
}

const TaskProgressContext = createContext<TaskProgressContextValue | null>(null)

export function TaskProgressProvider({ children }: { children: ReactNode }) {
  const [task, setTask] = useState<TaskProgressItem | null>(null)
  const timerRef = useRef<number | null>(null)

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const dismissTask = useCallback(() => {
    clearTimer()
    setTask(null)
  }, [clearTimer])

  const startDemoTask = useCallback(
    (title = '批量同步配置快照', totalSteps = 6) => {
      clearTimer()
      const total = Math.max(1, totalSteps)
      setTask({
        id: `task-${Date.now().toString(36)}`,
        title,
        status: 'running',
        total,
        done: 0,
        succeeded: 0,
        failed: 0,
      })

      timerRef.current = window.setInterval(() => {
        setTask((prev) => {
          if (!prev || prev.status !== 'running') {
            clearTimer()
            return prev
          }
          const nextDone = Math.min(prev.total, prev.done + 1)
          const finished = nextDone >= prev.total
          if (finished) {
            clearTimer()
          }
          return {
            ...prev,
            done: nextDone,
            succeeded: nextDone,
            status: finished ? 'completed' : 'running',
          }
        })
      }, 480)
    },
    [clearTimer],
  )

  useEffect(() => clearTimer, [clearTimer])

  return (
    <TaskProgressContext.Provider value={{ task, setTask, startDemoTask, dismissTask }}>
      {children}
    </TaskProgressContext.Provider>
  )
}

export function TaskProgressViewport() {
  const { task, dismissTask } = useTaskProgress()
  const { settings } = useAppSettings()
  if (!task) return null

  return (
    <div className="pointer-events-none sticky top-14 z-10 col-start-1 row-start-1 h-[calc(100svh-3.5rem)] max-h-full w-full p-4 pb-[calc(6.25rem+env(safe-area-inset-bottom))] md:pb-4">
      <div className="relative size-full">
        <TaskProgressCard
          task={task}
          position={settings.taskCardPosition}
          onClose={dismissTask}
        />
      </div>
    </div>
  )
}

export function useTaskProgress(): TaskProgressContextValue {
  const ctx = useContext(TaskProgressContext)
  if (!ctx) throw new Error('useTaskProgress must be used inside TaskProgressProvider')
  return ctx
}
