"use client"

import Link from "next/link"
import { IoPlay } from "react-icons/io5"

/**
 * Opens the presenter in full screen. Browsers only allow that in response to
 * a click, so it has to start here rather than on the presenter page.
 */
export function PresentButton({
  week,
  from,
}: {
  week: string
  /** Where to go back to, if not the usual page. */
  from?: "history"
}) {
  return (
    <Link
      href={`/present?week=${week}${from ? `&from=${from}` : ""}`}
      className="btn btn-primary btn-sm"
      onClick={(e) => {
        // Leave "open in new tab" clicks alone.
        if (e.ctrlKey || e.metaKey || e.shiftKey) return
        document.documentElement.requestFullscreen?.().catch(() => {})
      }}
    >
      <IoPlay />
      Present
    </Link>
  )
}
