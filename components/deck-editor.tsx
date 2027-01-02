"use client"

import { useEffect, useOptimistic, useState, useTransition } from "react"
import { unstable_rethrow } from "next/navigation"
import { autoScrollWindowForElements } from "@atlaskit/pragmatic-drag-and-drop-auto-scroll/element"
import { IoClose } from "react-icons/io5"
import { SortableGroup, SortableItem } from "@/components/sortable"
import {
  removeDeckCardAction,
  reorderDeckCardsAction,
  updateDeckAction,
  updateDeckCardAction,
} from "@/lib/actions"
import type { Deck, DeckCard } from "@/lib/decks"
import {
  animationNames,
  groupingNames,
  labelNames,
  statusBadge,
  statusLabel,
  themeNames,
} from "@/lib/deck-labels"

export function DeckEditor({ deck }: { deck: Deck }) {
  const locked = deck.presentedAt !== undefined
  const [cards, setOptimisticCards] = useOptimistic(deck.cards)
  const [, startReorder] = useTransition()
  const [reorderFailed, setReorderFailed] = useState(false)

  // Scroll the page when a card is dragged near its top or bottom edge.
  useEffect(() => autoScrollWindowForElements(), [])

  function reorder(orderedIds: string[]) {
    setReorderFailed(false)
    startReorder(async () => {
      setOptimisticCards(
        orderedIds.flatMap((id) => cards.find((card) => card.id === id) ?? []),
      )
      try {
        await reorderDeckCardsAction(deck.id, orderedIds)
      } catch (error) {
        unstable_rethrow(error)
        setReorderFailed(true)
      }
    })
  }

  return (
    <div className="space-y-4">
      {locked && (
        <div role="alert" className="alert alert-info alert-soft">
          <span>This deck has been presented, so it can’t be changed.</span>
        </div>
      )}
      <DeckOptions deck={deck} locked={locked} />
      {cards.length === 0 && (
        <div className="card bg-base-100 shadow">
          <p className="card-body text-center text-base-content/60">
            No cards in this deck.
          </p>
        </div>
      )}
      {reorderFailed && (
        <div role="alert" className="alert alert-error alert-soft">
          <span>Couldn’t save the new order. Try again.</span>
        </div>
      )}
      <SortableGroup
        items={cards.map((card) => card.id)}
        onReorderAction={reorder}
      >
        <ul className="space-y-4">
          {cards.map((card) => (
            <li key={card.id}>
              {locked ? (
                <CardEditor deckId={deck.id} card={card} locked />
              ) : (
                <SortableItem id={card.id}>
                  <CardEditor deckId={deck.id} card={card} locked={false} />
                </SortableItem>
              )}
            </li>
          ))}
        </ul>
      </SortableGroup>
    </div>
  )
}

/** Saves a set of fields through a form action, tracking what was last saved. */
function useAutosave<T extends Record<string, string>>(
  initial: T,
  action: (formData: FormData) => Promise<void>,
  ids: Record<string, string>,
) {
  const [values, setValues] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle")
  const [isPending, startTransition] = useTransition()

  function save(next: T = values) {
    if (Object.keys(next).every((key) => next[key] === saved[key])) return
    const formData = new FormData()
    for (const [key, value] of Object.entries({ ...ids, ...next })) {
      formData.set(key, value)
    }
    startTransition(async () => {
      try {
        await action(formData)
        setSaved(next)
        setStatus("saved")
      } catch (error) {
        unstable_rethrow(error)
        setStatus("error")
      }
    })
  }

  return { values, setValues, save, status, isPending }
}

function SaveStatus({
  status,
  isPending,
  onRetry,
}: {
  status: "idle" | "saved" | "error"
  isPending: boolean
  onRetry: () => void
}) {
  return (
    <span className="text-xs" aria-live="polite">
      {isPending ? (
        <span className="text-base-content/60">Saving…</span>
      ) : status === "error" ? (
        <span className="text-error">
          Couldn’t save.{" "}
          <button type="button" className="link" onClick={onRetry}>
            Try again
          </button>
        </span>
      ) : status === "saved" ? (
        <span className="text-base-content/60">Saved</span>
      ) : null}
    </span>
  )
}

function DeckOptions({ deck, locked }: { deck: Deck; locked: boolean }) {
  const { values, setValues, save, status, isPending } = useAutosave(
    {
      title: deck.title,
      theme: deck.theme ?? "",
      animation: deck.animation as string,
      groupBy: deck.groupBy as string,
    },
    updateDeckAction,
    { deckId: deck.id },
  )

  const selects = [
    {
      key: "theme",
      label: "Theme",
      options: { "": "Same as app", ...themeNames },
    },
    { key: "animation", label: "Animation", options: animationNames },
    { key: "groupBy", label: "Grouping", options: groupingNames },
  ] as const

  return (
    <div className="space-y-3">
      <input
        value={values.title}
        onChange={(e) => setValues({ ...values, title: e.target.value })}
        onBlur={() => save()}
        disabled={locked}
        placeholder="Weekly scrum"
        aria-label="Deck title"
        className="input input-lg w-full font-bold"
      />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {selects.map(({ key, label, options }) => (
          <label key={key} className="select select-sm w-full">
            <span className="label">{label}</span>
            <select
              value={values[key]}
              onChange={(e) => {
                const next = { ...values, [key]: e.target.value }
                setValues(next)
                save(next)
              }}
              disabled={locked}
            >
              {Object.entries(options).map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <SaveStatus
        status={status}
        isPending={isPending}
        onRetry={() => save()}
      />
    </div>
  )
}

function CardEditor({
  deckId,
  card,
  locked,
}: {
  deckId: string
  card: DeckCard
  locked: boolean
}) {
  const { values, setValues, save, status, isPending } = useAutosave(
    {
      headline: card.headline,
      comment: card.comment,
      label: card.label ?? "",
    },
    updateDeckCardAction,
    { deckId, cardId: card.id },
  )
  const [isRemoving, startRemoving] = useTransition()
  const [removeFailed, setRemoveFailed] = useState(false)
  const task = card.task
  const name = card.headline || task?.title || "note"

  function remove() {
    const formData = new FormData()
    formData.set("deckId", deckId)
    formData.set("cardId", card.id)
    setRemoveFailed(false)
    startRemoving(async () => {
      try {
        await removeDeckCardAction(formData)
      } catch (error) {
        unstable_rethrow(error)
        setRemoveFailed(true)
      }
    })
  }

  return (
    <div
      className={`card bg-base-100 shadow ${isRemoving ? "opacity-50" : ""}`}
    >
      <div className="card-body p-4 gap-3">
        <div className="flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold">{task ? task.title : "Note"}</h3>
            {task && (
              <p className="text-xs text-base-content/60">
                {[task.listName, task.assignees.join(", ")]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
          </div>
          {task && (
            <span
              className={`badge badge-sm whitespace-nowrap ${statusBadge[task.status]}`}
            >
              {statusLabel[task.status]}
            </span>
          )}
          {!locked && (
            <button
              type="button"
              onClick={remove}
              disabled={isRemoving}
              className="btn btn-ghost btn-xs btn-circle"
              aria-label={`Remove ${name}`}
              title="Remove from deck"
            >
              <IoClose className="size-4" />
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            value={values.headline}
            onChange={(e) => setValues({ ...values, headline: e.target.value })}
            onBlur={() => save()}
            disabled={locked}
            placeholder={
              task ? "Headline (uses the task title if empty)" : "Headline"
            }
            aria-label={`Headline for ${name}`}
            className="input input-sm w-full sm:flex-1"
          />
          <select
            value={values.label}
            onChange={(e) => {
              const next = { ...values, label: e.target.value }
              setValues(next)
              save(next)
            }}
            disabled={locked}
            aria-label={`Label for ${name}`}
            className="select select-sm w-full sm:w-36"
          >
            <option value="">No label</option>
            {Object.entries(labelNames).map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
        </div>
        <textarea
          value={values.comment}
          onChange={(e) => setValues({ ...values, comment: e.target.value })}
          onBlur={() => save()}
          disabled={locked}
          placeholder="Comment"
          aria-label={`Comment for ${name}`}
          rows={2}
          className="textarea textarea-sm w-full"
        />
        <SaveStatus
          status={status}
          isPending={isPending}
          onRetry={() => save()}
        />
        {removeFailed && (
          <span className="text-xs text-error" role="alert">
            Couldn’t remove this card. Try again.
          </span>
        )}
      </div>
    </div>
  )
}
