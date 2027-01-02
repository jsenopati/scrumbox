import type { WeekItem, WeekSummary } from "@/lib/metrics"

export function WeekPanel({
  week,
  onSelectTask,
}: {
  week: WeekSummary
  onSelectTask: (taskId: string) => void
}) {
  return (
    <section className="card bg-base-100 shadow mb-6">
      <div className="card-body p-4 gap-4">
        <div className="flex items-baseline gap-3">
          <h2 className="font-bold text-lg">This week</h2>
          <span className="text-xs text-base-content/60">Last 7 days</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <WeekColumn
            title="Finished"
            accent="text-success"
            empty="Nothing finished in the last 7 days."
            items={week.finished}
            onSelectTask={onSelectTask}
          />
          <WeekColumn
            title="In progress"
            accent="text-warning"
            empty="Nothing in progress."
            items={week.inProgress}
            onSelectTask={onSelectTask}
          />
          <WeekColumn
            title="Up next"
            accent="text-base-content"
            empty="Nothing queued up."
            items={week.upNext}
            onSelectTask={onSelectTask}
          />
        </div>
      </div>
    </section>
  )
}

const MAX_VISIBLE = 5

function WeekColumn({
  title,
  accent,
  empty,
  items,
  onSelectTask,
}: {
  title: string
  accent: string
  empty: string
  items: WeekItem[]
  onSelectTask: (taskId: string) => void
}) {
  const hidden = items.length - MAX_VISIBLE

  return (
    <div className="min-w-0">
      <h3 className={`font-semibold mb-2 ${accent}`}>
        {title} ({items.length})
      </h3>
      {items.length === 0 && (
        <p className="text-sm text-base-content/60">{empty}</p>
      )}
      <ul className="space-y-1">
        {items.slice(0, MAX_VISIBLE).map(({ task, listName }) => (
          <li key={task.id}>
            <button
              type="button"
              onClick={() => onSelectTask(task.id)}
              className="w-full text-left rounded-btn px-2 py-1 -mx-2 cursor-pointer hover:bg-base-200 focus-visible:ring-2 focus-visible:ring-primary"
            >
              <span className="block font-medium">{task.title}</span>
              <span className="block text-xs text-base-content/60">
                {[listName, task.assignees.join(", ")]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <p className="text-xs text-base-content/60 mt-1">+{hidden} more</p>
      )}
    </div>
  )
}
