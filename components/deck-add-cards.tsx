"use client"

import { useState, useTransition } from "react"
import { unstable_rethrow } from "next/navigation"
import { IoAdd, IoSearch } from "react-icons/io5"
import { statusBadge, statusLabel } from "@/components/deck-editor"
import { addNoteCardAction, addTaskCardAction } from "@/lib/actions"
import type { CardTask } from "@/lib/decks"

export type TaskOption = { id: string } & Pick<
  CardTask,
  "title" | "assignees" | "status" | "listName"
>

const MAX_RESULTS = 8

/** Tasks where every word of the query is in the title, list or assignees. */
function searchTasks(tasks: TaskOption[], query: string): TaskOption[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) return []
  return tasks.filter((task) => {
    const text = [task.title, task.listName, ...task.assignees]
      .join(" ")
      .toLowerCase()
    return words.every((word) => text.includes(word))
  })
}

export function DeckAddCards({
  deckId,
  tasks,
}: {
  deckId: string
  tasks: TaskOption[]
}) {
  const [query, setQuery] = useState("")
  const [note, setNote] = useState("")
  const [failed, setFailed] = useState(false)
  const [isPending, startTransition] = useTransition()
  const matches = searchTasks(tasks, query)
  const extra = matches.length - MAX_RESULTS

  function run(action: () => Promise<void>) {
    setFailed(false)
    startTransition(async () => {
      try {
        await action()
      } catch (error) {
        unstable_rethrow(error)
        setFailed(true)
      }
    })
  }

  function addNote() {
    if (!note.trim() || isPending) return
    run(async () => {
      await addNoteCardAction(deckId, note)
      setNote("")
    })
  }

  return (
    <section className="card bg-base-100 shadow mt-6">
      <div className="card-body p-4 gap-3">
        <h2 className="font-semibold">Add cards</h2>

        <label className="input input-sm w-full">
          <IoSearch className="text-base-content/60" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a task by title, list or person"
            aria-label="Find a task to add"
          />
        </label>

        {query.trim() && matches.length === 0 && (
          <p className="text-sm text-base-content/60">
            No matching tasks that aren’t already in the deck.
          </p>
        )}
        {matches.length > 0 && (
          <ul aria-label="Matching tasks">
            {matches.slice(0, MAX_RESULTS).map((task) => (
              <li key={task.id}>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => run(() => addTaskCardAction(deckId, task.id))}
                  className="flex w-full items-center gap-3 rounded-field px-2 py-1.5 text-left cursor-pointer hover:bg-base-200 focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
                >
                  <IoAdd className="size-4 shrink-0" />
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-medium">
                      {task.title}
                    </span>
                    <span className="block text-xs text-base-content/60">
                      {[task.listName, task.assignees.join(", ")]
                        .filter(Boolean)
                        .join(" · ")}
                    </span>
                  </span>
                  <span
                    className={`badge badge-sm whitespace-nowrap ${statusBadge[task.status]}`}
                  >
                    {statusLabel[task.status]}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {extra > 0 && (
          <p className="text-xs text-base-content/60">
            +{extra} more. Keep typing to narrow it down.
          </p>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault()
            addNote()
          }}
          className="flex gap-2"
        >
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Or write your own, like “Out Thursday”"
            aria-label="Text for a new card"
            className="input input-sm flex-1"
          />
          <button
            type="submit"
            disabled={isPending || !note.trim()}
            className="btn btn-sm"
          >
            Add note
          </button>
        </form>

        {failed && (
          <span className="text-xs text-error" role="alert">
            Couldn’t add the card. Try again.
          </span>
        )}
      </div>
    </section>
  )
}
