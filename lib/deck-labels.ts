import type {
  CardLabel,
  CardTask,
  DeckAnimation,
  DeckGrouping,
  DeckTheme,
} from "./decks"

// How deck options, statuses and labels are shown. Safe to import in the
// browser.

export const themeNames: Record<DeckTheme, string> = {
  cupcake: "Cupcake",
  dracula: "Dracula",
  synthwave: "Synthwave",
  retro: "Retro",
  cyberpunk: "Cyberpunk",
  sunset: "Sunset",
}

export const animationNames: Record<DeckAnimation, string> = {
  fly: "Fly off",
  lift: "Lift away",
  turn: "Page turn",
  zoom: "Zoom through",
}

export const groupingNames: Record<DeckGrouping, string> = {
  none: "No grouping",
  person: "By person",
  status: "By status",
}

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
