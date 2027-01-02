import type { Metadata } from "next"
import Link from "next/link"
import { IoArrowBack } from "react-icons/io5"
import { LogoutButton } from "@/components/logout-button"
import { PresentButton } from "@/components/present-button"
import { ThemeToggle } from "@/components/theme-toggle"
import { listDecks } from "@/lib/decks"
import { requireRole } from "@/lib/session"
import { formatWeek } from "@/lib/week"

export const metadata: Metadata = { title: "Past scrums - ScrumBox" }

export default async function DeckHistoryPage() {
  const isEditor = (await requireRole("viewer")) === "editor"
  const decks = (await listDecks()).filter((deck) => isEditor || deck.presented)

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
          <h1 className="text-xl font-bold whitespace-nowrap">Past scrums</h1>
        </div>
        <div className="navbar-end gap-2">
          <ThemeToggle />
          <LogoutButton />
        </div>
      </div>

      {decks.length === 0 ? (
        <div className="card bg-base-100 shadow">
          <p className="card-body text-center text-base-content/60">
            No scrums have been presented yet.
          </p>
        </div>
      ) : (
        <ul className="list bg-base-100 rounded-box shadow">
          {decks.map((deck) => (
            <li key={deck.id} className="list-row items-center">
              <div className="list-col-grow min-w-0">
                <h2 className="font-semibold wrap-anywhere">
                  {deck.title || "Weekly scrum"}
                </h2>
                <p className="text-xs text-base-content/60">
                  Week of {formatWeek(deck.weekOf)} · {deck.cardCount}{" "}
                  {deck.cardCount === 1 ? "card" : "cards"}
                </p>
              </div>
              {deck.presented ? (
                <PresentButton week={deck.weekOf} from="history" />
              ) : (
                <>
                  <span className="badge badge-sm badge-ghost">Draft</span>
                  <Link
                    href={`/present/setup?week=${deck.weekOf}`}
                    className="btn btn-sm"
                  >
                    Edit
                  </Link>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
