"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import type { Deck, DeckCard, DeckSummary } from "@/lib/decks"
import {
  labelBadge,
  labelNames,
  statusBadge,
  statusLabel,
} from "@/lib/deck-labels"
import { formatWeek } from "@/lib/week"

type Slide = { id: string; name: string; content: ReactNode }

function buildSlides(deck: Deck, summary: DeckSummary): Slide[] {
  const title = deck.title || "Weekly scrum"
  return [
    {
      id: "title",
      name: title,
      content: (
        <TitleSlide title={title} weekOf={deck.weekOf} summary={summary} />
      ),
    },
    ...deck.cards
      // A note with its text cleared has nothing to show.
      .filter((card) => card.task || card.headline || card.comment)
      .map((card) => ({
        id: card.id,
        name: card.headline || card.task?.title || "Note",
        content: <CardSlide card={card} />,
      })),
    {
      id: "up-next",
      name: "Up next",
      content: <UpNextSlide tasks={summary.upNext} />,
    },
  ]
}

const NEXT_KEYS = ["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"]
const BACK_KEYS = ["ArrowLeft", "ArrowUp", "PageUp", "Backspace"]

/** How many cards show behind the current one. */
const STACK_DEPTH = 2

/** Where a slide sits, given how far it is from the current one. */
function slidePosition(offset: number): string {
  if (offset < 0) return "-translate-x-[110vw] -rotate-12"
  if (offset === 0) return ""
  if (offset === 1) return "translate-y-6 scale-95"
  if (offset === STACK_DEPTH) return "translate-y-12 scale-90"
  return "translate-y-12 scale-90 opacity-0"
}

export function Presenter({
  deck,
  summary,
  exitHref,
}: {
  deck: Deck
  summary: DeckSummary
  exitHref: string
}) {
  const router = useRouter()
  const [index, setIndex] = useState(0)
  const exiting = useRef(false)
  const slides = buildSlides(deck, summary)
  const last = slides.length - 1
  // The deck can shrink if it's edited while being presented.
  const current = Math.min(index, last)

  const move = useCallback(
    (step: number) =>
      setIndex((i) => Math.max(0, Math.min(last, Math.min(i, last) + step))),
    [last],
  )

  const exit = useCallback(() => {
    if (exiting.current) return
    exiting.current = true
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    router.push(exitHref)
  }, [router, exitHref])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (event.key === "Escape") exit()
      else if (NEXT_KEYS.includes(event.key)) {
        event.preventDefault()
        // Holding a key down shouldn't race through the deck.
        if (!event.repeat) move(1)
      } else if (BACK_KEYS.includes(event.key)) {
        event.preventDefault()
        if (!event.repeat) move(-1)
      } else if (event.key === "Home") setIndex(0)
      else if (event.key === "End") setIndex(last)
    }
    // In full screen the browser handles Esc itself and only reports this.
    function onFullscreenChange() {
      if (!document.fullscreenElement) exit()
    }
    window.addEventListener("keydown", onKeyDown)
    document.addEventListener("fullscreenchange", onFullscreenChange)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("fullscreenchange", onFullscreenChange)
    }
  }, [move, exit, last])

  return (
    <main
      className="fixed inset-0 z-50 overflow-hidden bg-base-200 select-none"
      // The left third goes back, so touch screens can too.
      onClick={(event) => move(event.clientX < window.innerWidth / 3 ? -1 : 1)}
    >
      <p className="sr-only" aria-live="polite">
        {slides[current].name}, {current + 1} of {slides.length}
      </p>

      {slides.map((slide, i) => {
        const offset = i - current
        // One extra on each side, so cards animate in and out.
        if (offset < -1 || offset > STACK_DEPTH + 1) return null
        return (
          <section
            key={slide.id}
            inert={offset !== 0}
            style={{ zIndex: slides.length - i }}
            className={`absolute inset-0 flex items-center justify-center p-4 pb-20 sm:p-12 sm:pb-24 pointer-events-none transition duration-500 ease-out motion-reduce:transition-none ${slidePosition(offset)}`}
          >
            <div className="card bg-base-100 shadow-xl w-full max-w-5xl h-full max-h-160 pointer-events-auto">
              <div className="card-body overflow-y-auto p-6 sm:p-12">
                <div className="my-auto">{slide.content}</div>
              </div>
            </div>
          </section>
        )
      })}

      <progress
        className="progress progress-primary absolute bottom-6 inset-x-0 mx-auto w-40"
        value={current + 1}
        max={slides.length}
        aria-hidden
      />
    </main>
  )
}

function TitleSlide({
  title,
  weekOf,
  summary,
}: {
  title: string
  weekOf: string
  summary: DeckSummary
}) {
  const numbers = [
    { label: "Finished", value: summary.finished, color: "text-success" },
    { label: "In progress", value: summary.inProgress, color: "text-warning" },
    { label: "Up next", value: summary.upNext.length, color: "" },
  ]
  return (
    <div className="text-center">
      <p className="text-lg sm:text-2xl text-base-content/60">
        Week of {formatWeek(weekOf)}
      </p>
      <h1 className="mt-2 text-4xl sm:text-7xl font-bold text-balance wrap-anywhere">
        {title}
      </h1>
      <dl className="mt-10 sm:mt-16 flex justify-center gap-8 sm:gap-20">
        {numbers.map(({ label, value, color }) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-sm sm:text-xl text-base-content/60">{label}</dt>
            <dd className={`text-5xl sm:text-8xl font-bold ${color}`}>
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function CardSlide({ card }: { card: DeckCard }) {
  const { task, label } = card
  const headline = card.headline || task?.title
  return (
    <div className="space-y-6 sm:space-y-8">
      {(task || label) && (
        <div className="flex flex-wrap gap-3">
          {task && (
            <span className={`badge badge-xl ${statusBadge[task.status]}`}>
              {statusLabel[task.status]}
            </span>
          )}
          {label && (
            <span className={`badge badge-xl ${labelBadge[label]}`}>
              {labelNames[label]}
            </span>
          )}
        </div>
      )}
      {headline && (
        <h2 className="text-3xl sm:text-6xl font-bold text-balance wrap-anywhere">
          {headline}
        </h2>
      )}
      {card.comment && (
        <p className="text-xl sm:text-3xl whitespace-pre-wrap wrap-anywhere">
          {card.comment}
        </p>
      )}
      {task && (
        <p className="text-base sm:text-xl text-base-content/60">
          {[
            card.headline && card.headline !== task.title ? task.title : "",
            task.assignees.join(", "),
            task.listName,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}
    </div>
  )
}

const MAX_UP_NEXT = 6

function UpNextSlide({ tasks }: { tasks: DeckSummary["upNext"] }) {
  const extra = tasks.length - MAX_UP_NEXT
  return (
    <div>
      <h2 className="text-4xl sm:text-6xl font-bold">Up next</h2>
      {tasks.length === 0 && (
        <p className="mt-8 text-xl sm:text-3xl text-base-content/60">
          Nothing queued up.
        </p>
      )}
      <ul className="mt-6 sm:mt-10 space-y-3 sm:space-y-4">
        {tasks.slice(0, MAX_UP_NEXT).map((task) => (
          <li key={task.id} className="flex flex-wrap items-baseline gap-x-4">
            <span className="text-lg sm:text-2xl font-medium">
              {task.title}
            </span>
            {task.assignees.length > 0 && (
              <span className="text-sm sm:text-lg text-base-content/60">
                {task.assignees.join(", ")}
              </span>
            )}
          </li>
        ))}
      </ul>
      {extra > 0 && (
        <p className="mt-4 text-sm sm:text-lg text-base-content/60">
          +{extra} more
        </p>
      )}
    </div>
  )
}
