import type { ProjectData, Task, TaskList } from "./data"

export function calculateProgress(tasks: Task[]): number {
  if (tasks.length === 0) return 0
  const completed = tasks.filter((t) => t.status === "completed").length
  return Math.round((completed / tasks.length) * 100)
}

export function calculateStoryPoints(tasks: Task[]): {
  total: number
  completed: number
} {
  const total = tasks.reduce((sum, task) => sum + (task.storyPoints ?? 0), 0)
  const completed = tasks
    .filter((t) => t.status === "completed")
    .reduce((sum, task) => sum + (task.storyPoints ?? 0), 0)
  return { total, completed }
}

export interface WeekItem {
  task: Task
  listName: string
}

export interface WeekSummary {
  finished: WeekItem[]
  inProgress: WeekItem[]
  upNext: WeekItem[]
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

export function summarizeWeek(
  data: ProjectData,
  now: number = Date.now(),
): WeekSummary {
  const toItems = (lists: TaskList[]): WeekItem[] =>
    lists.flatMap((list) =>
      list.tasks.map((task) => ({ task, listName: list.name })),
    )
  const active = toItems(data.taskLists)
  const completedTime = (item: WeekItem) =>
    item.task.completedAt ? Date.parse(item.task.completedAt) : 0

  return {
    // Include archived lists: work finished this week still counts after its
    // list has been archived.
    finished: [...active, ...toItems(data.archivedTaskLists)]
      .filter(
        (item) =>
          item.task.status === "completed" &&
          completedTime(item) >= now - WEEK_MS,
      )
      .sort((a, b) => completedTime(b) - completedTime(a)),
    inProgress: active.filter((item) => item.task.status === "in-progress"),
    upNext: (["focus", "upnext"] as const).flatMap((section) =>
      toItems(data.taskLists.filter((list) => list.section === section)).filter(
        (item) => item.task.status === "not-started",
      ),
    ),
  }
}
