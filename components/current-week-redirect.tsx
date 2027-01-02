"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { currentMonday } from "@/lib/week"

/** Picks the week in the browser, because the server's date can differ. */
export function CurrentWeekRedirect({ path }: { path: string }) {
  const router = useRouter()

  useEffect(() => {
    router.replace(`${path}?week=${currentMonday()}`)
  }, [router, path])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <span
        className="loading loading-spinner loading-lg"
        aria-label="Loading"
      />
    </div>
  )
}
