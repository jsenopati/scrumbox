"use client"

import Link from "next/link"
import { IoPlay } from "react-icons/io5"

/**
 * Opens the presenter in full screen. Browsers only allow that in response to
 * a click, so it has to start here rather than on the presenter page.
 */
export function PresentButton({ week }: { week: string }) {
  return (
    <Link
      href={`/present?week=${week}`}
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
