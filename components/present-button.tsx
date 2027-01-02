import Link from "next/link"
import { IoPlay } from "react-icons/io5"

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
    >
      <IoPlay />
      Present
    </Link>
  )
}
