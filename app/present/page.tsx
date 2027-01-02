import type { Metadata } from "next"
import Link from "next/link"
import { CurrentWeekRedirect } from "@/components/current-week-redirect"
import { Presenter } from "@/components/presenter"
import { getDeck, getDeckSummary } from "@/lib/decks"
import { requireRole } from "@/lib/session"
import { formatWeek, isMonday } from "@/lib/week"

export const metadata: Metadata = { title: "Scrum - ScrumBox" }

export default async function PresentPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const role = await requireRole("viewer")

  const { week, from } = await searchParams
  if (typeof week !== "string" || !isMonday(week)) {
    return <CurrentWeekRedirect path="/present" />
  }

  const deck = await getDeck(week)
  const isEditor = role === "editor"
  const homeHref = isEditor ? `/present/setup?week=${week}` : "/dashboard"

  if (!deck) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-4 text-center">
        <p>There’s no deck for the week of {formatWeek(week)} yet.</p>
        <Link href={homeHref} className="btn">
          {isEditor ? "Set one up" : "Back to dashboard"}
        </Link>
      </div>
    )
  }

  return (
    <Presenter
      deck={deck}
      summary={deck.summary ?? (await getDeckSummary())}
      exitHref={from === "history" ? "/present/history" : homeHref}
    />
  )
}
