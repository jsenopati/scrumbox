import type { CardLabel, CardTask } from "./decks"

// How statuses and labels look on deck cards. Safe to import in the browser.

export const statusBadge: Record<CardTask["status"], string> = {
  completed: "badge-success",
  "in-progress": "badge-warning",
  "not-started": "badge-ghost",
}

export const statusLabel: Record<CardTask["status"], string> = {
  completed: "Finished",
  "in-progress": "In progress",
  "not-started": "Not started",
}

export const labelBadge: Record<CardLabel, string> = {
  blocked: "badge-error",
  "shout-out": "badge-accent",
}

export const labelNames: Record<CardLabel, string> = {
  blocked: "Blocked",
  "shout-out": "Shout-out",
}
