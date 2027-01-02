// Weeks are identified by their Monday, written as YYYY-MM-DD.

function parseUtc(value: string): Date {
  return new Date(`${value}T00:00:00Z`)
}

export function isMonday(value: string): boolean {
  const date = parseUtc(value)
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value &&
    date.getUTCDay() === 1
  )
}

/** This week's Monday in the local time zone, so call it in the browser. */
export function currentMonday(now: Date = new Date()): string {
  const daysSinceMonday = (now.getDay() + 6) % 7
  return new Date(
    Date.UTC(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - daysSinceMonday,
    ),
  )
    .toISOString()
    .slice(0, 10)
}

export function addWeeks(monday: string, weeks: number): string {
  const date = parseUtc(monday)
  date.setUTCDate(date.getUTCDate() + weeks * 7)
  return date.toISOString().slice(0, 10)
}

export function formatWeek(monday: string): string {
  return parseUtc(monday).toLocaleDateString("en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  })
}
