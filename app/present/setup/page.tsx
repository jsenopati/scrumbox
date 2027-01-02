import type { Metadata } from "next"
import Link from "next/link"
import {
  IoArrowBack,
  IoChevronBack,
  IoChevronForward,
  IoRefresh,
} from "react-icons/io5"
import { CurrentWeekRedirect } from "@/components/current-week-redirect"
import { DeckAddCards, type TaskOption } from "@/components/deck-add-cards"
import { DeckEditor } from "@/components/deck-editor"
import { LogoutButton } from "@/components/logout-button"
import { MarkPresentedButton } from "@/components/mark-presented-button"
import { PresentButton } from "@/components/present-button"
import { SubmitButton } from "@/components/submit-button"
import { ThemeToggle } from "@/components/theme-toggle"
import { prepareDeckAction } from "@/lib/actions"
import { getProjectData } from "@/lib/data"
import { getDeck, type Deck } from "@/lib/decks"
import { requireRole } from "@/lib/session"
import { addWeeks, formatWeek, isMonday } from "@/lib/week"

export const metadata: Metadata = { title: "Scrum setup - ScrumBox" }

/** Every task that isn't on a card yet, active lists first. */
async function getTaskOptions(deck: Deck): Promise<TaskOption[]> {
  const { taskLists, archivedTaskLists } = await getProjectData()
  const used = new Set(deck.cards.map((card) => card.taskId))
  return [...taskLists, ...archivedTaskLists].flatMap((list) =>
    list.tasks
      .filter((task) => !used.has(task.id))
      .map(({ id, title, assignees, status }) => ({
        id,
        title,
        assignees,
        status,
        listName: list.name,
      })),
  )
}

export default async function DeckSetupPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  await requireRole("editor")

  const { week } = await searchParams
  if (typeof week !== "string" || !isMonday(week)) {
    return <CurrentWeekRedirect path="/present/setup" />
  }

  const deck = await getDeck(week)
  const isDraft = deck !== null && !deck.presentedAt
  const taskOptions = isDraft ? await getTaskOptions(deck) : []

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div className="navbar bg-base-100 rounded-box shadow-sm mb-6 px-4">
        <div className="navbar-start gap-2">
          <Link
            href="/dashboard"
            className="btn btn-ghost btn-sm btn-circle"
            aria-label="Back to dashboard"
          >
            <IoArrowBack className="size-5" />
          </Link>
          <h1 className="text-xl font-bold whitespace-nowrap">Scrum setup</h1>
        </div>
        <div className="navbar-end gap-2">
          {deck && <PresentButton week={week} />}
          <ThemeToggle />
          <LogoutButton />
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 mb-6">
        <Link
          href={`/present/setup?week=${addWeeks(week, -1)}`}
          className="btn btn-ghost btn-sm btn-circle"
          aria-label="Previous week"
        >
          <IoChevronBack className="size-5" />
        </Link>
        <h2 className="font-semibold text-center">
          Week of {formatWeek(week)}
        </h2>
        <Link
          href={`/present/setup?week=${addWeeks(week, 1)}`}
          className="btn btn-ghost btn-sm btn-circle"
          aria-label="Next week"
        >
          <IoChevronForward className="size-5" />
        </Link>
      </div>

      {deck ? (
        <>
          <DeckEditor key={deck.id} deck={deck} />
          {isDraft && (
            <>
              <DeckAddCards
                key={`add-${deck.id}`}
                deckId={deck.id}
                tasks={taskOptions}
              />
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <form action={prepareDeckAction}>
                  <input type="hidden" name="weekOf" value={week} />
                  <SubmitButton className="btn btn-ghost btn-sm">
                    <IoRefresh />
                    Check for new suggestions
                  </SubmitButton>
                </form>
                <MarkPresentedButton deckId={deck.id} />
              </div>
            </>
          )}
        </>
      ) : (
        <div className="card bg-base-100 shadow">
          <form
            action={prepareDeckAction}
            className="card-body items-center text-center gap-4"
          >
            <input type="hidden" name="weekOf" value={week} />
            <p className="text-base-content/60">
              No deck for this week yet. Start one with cards for everything
              finished, started or added since the last scrum.
            </p>
            <SubmitButton className="btn btn-primary">Start deck</SubmitButton>
          </form>
        </div>
      )}

      <p className="mt-8 text-center text-sm">
        <Link href="/present/history" className="link link-hover">
          Past scrums
        </Link>
      </p>
    </div>
  )
}
