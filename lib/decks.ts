import { getProjectData, type Task } from "./data"
import { suggestTasks, summarizeWeek, WEEK_MS } from "./metrics"
import { supabase } from "./supabase"

export const DECK_GROUPINGS = ["none", "person", "status"] as const
export type DeckGrouping = (typeof DECK_GROUPINGS)[number]

/** Each of these also has to be turned on in app/globals.css. */
export const DECK_THEMES = [
  "cupcake",
  "dracula",
  "synthwave",
  "retro",
  "cyberpunk",
  "sunset",
] as const
export type DeckTheme = (typeof DECK_THEMES)[number]

export const DECK_ANIMATIONS = ["fly", "lift", "turn", "zoom"] as const
export type DeckAnimation = (typeof DECK_ANIMATIONS)[number]

export const CARD_LABELS = ["blocked", "shout-out"] as const
export type CardLabel = (typeof CARD_LABELS)[number]

/** The parts of a task a card shows. Also the shape of a card's snapshot. */
export interface CardTask {
  title: string
  description: string
  assignees: string[]
  status: Task["status"]
  storyPoints: number | null
  listName: string
}

export interface DeckCard {
  id: string
  kind: "task" | "note"
  taskId?: string
  /** Undefined for notes. */
  task?: CardTask
  /** Empty means use the task's title. */
  headline: string
  comment: string
  label?: CardLabel
  sortOrder: number
}

export interface Deck {
  id: string
  /** Monday of the deck's week, as YYYY-MM-DD. */
  weekOf: string
  title: string
  groupBy: DeckGrouping
  /** Undefined means whichever theme the viewer uses in the app. */
  theme?: DeckTheme
  animation: DeckAnimation
  presentedAt?: string
  /** Saved when the deck was presented. Drafts use getDeckSummary instead. */
  summary?: DeckSummary
  cards: DeckCard[]
}

export interface DeckListItem {
  id: string
  weekOf: string
  title: string
  presented: boolean
  cardCount: number
}

/** The numbers on the title card and the tasks on the closing one. */
export interface DeckSummary {
  finished: number
  inProgress: number
  upNext: { id: string; title: string; assignees: string[] }[]
}

interface CardRow {
  id: string
  kind: DeckCard["kind"]
  task_id: string | null
  headline: string
  comment: string
  label: CardLabel | null
  sort_order: number
  snapshot: CardTask | null
  tasks: {
    title: string
    description: string
    assignees: string[] | null
    status: Task["status"]
    story_points: number | null
    task_lists: { name: string }
  } | null
}

interface DeckRow {
  id: string
  week_of: string
  title: string
  group_by: DeckGrouping
  theme: string | null
  animation: string | null
  presented_at: string | null
  snapshot: DeckSummary | null
  deck_cards: CardRow[]
}

function mapCardRow(row: CardRow, presented: boolean): DeckCard {
  const live = row.tasks
  // A draft can hold snapshots if marking it as presented failed partway.
  const snapshot = presented ? row.snapshot : null
  return {
    id: row.id,
    kind: row.kind,
    taskId: row.task_id ?? undefined,
    task:
      snapshot ??
      (live
        ? {
            title: live.title,
            description: live.description,
            assignees: live.assignees ?? [],
            status: live.status,
            storyPoints: live.story_points,
            listName: live.task_lists.name,
          }
        : undefined),
    headline: row.headline,
    comment: row.comment,
    label: row.label ?? undefined,
    sortOrder: row.sort_order,
  }
}

// --- reads ------------------------------------------------------------------

/** Loads a week's deck with its visible cards, or null if there isn't one. */
export async function getDeck(weekOf: string): Promise<Deck | null> {
  const { data, error } = await supabase
    .from("decks")
    .select(
      `id, week_of, title, group_by, theme, animation, presented_at, snapshot,
      deck_cards (
        id, kind, task_id, headline, comment, label, sort_order, snapshot,
        tasks ( title, description, assignees, status, story_points,
          task_lists ( name ) )
      )`,
    )
    .eq("week_of", weekOf)
    .eq("deck_cards.hidden", false)
    .order("sort_order", { referencedTable: "deck_cards" })
    .order("created_at", { referencedTable: "deck_cards" })
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!data) return null

  const row = data as unknown as DeckRow
  return {
    id: row.id,
    weekOf: row.week_of,
    title: row.title,
    groupBy: row.group_by,
    theme: DECK_THEMES.find((t) => t === row.theme),
    animation: DECK_ANIMATIONS.find((a) => a === row.animation) ?? "fly",
    presentedAt: row.presented_at ?? undefined,
    summary: row.presented_at ? (row.snapshot ?? undefined) : undefined,
    cards: row.deck_cards
      .map((card) => mapCardRow(card, row.presented_at !== null))
      // The task was deleted before the deck was presented.
      .filter((card) => card.kind === "note" || card.task),
  }
}

/** Every deck, newest week first. */
export async function listDecks(): Promise<DeckListItem[]> {
  const { data, error } = await supabase
    .from("decks")
    .select("id, week_of, title, presented_at, deck_cards ( count )")
    .eq("deck_cards.hidden", false)
    .order("week_of", { ascending: false })

  if (error) throw new Error(error.message)
  return data.map((row) => ({
    id: row.id as string,
    weekOf: row.week_of as string,
    title: row.title as string,
    presented: row.presented_at !== null,
    cardCount: row.deck_cards[0]?.count ?? 0,
  }))
}

/** When the last deck was presented, or a week ago if none has been. */
async function getSuggestionsStart(): Promise<number> {
  const { data, error } = await supabase
    .from("decks")
    .select("presented_at")
    .not("presented_at", "is", null)
    .order("presented_at", { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return data ? Date.parse(data.presented_at as string) : Date.now() - WEEK_MS
}

export async function getDeckSummary(): Promise<DeckSummary> {
  const [data, since] = await Promise.all([
    getProjectData(),
    getSuggestionsStart(),
  ])
  const { finished, inProgress, upNext } = summarizeWeek(data, since)
  return {
    finished: finished.length,
    inProgress: inProgress.length,
    upNext: upNext.map(({ task: { id, title, assignees } }) => ({
      id,
      title,
      assignees,
    })),
  }
}

// --- writes -----------------------------------------------------------------

async function requireDraft(deckId: string): Promise<void> {
  const { data, error } = await supabase
    .from("decks")
    .select("presented_at")
    .eq("id", deckId)
    .maybeSingle()

  if (error) throw new Error(error.message)
  if (!data) throw new Error("Deck not found")
  if (data.presented_at) {
    throw new Error("This deck has been presented and can't be changed")
  }
}

/** The sort_order of the deck's last card, counting hidden ones. */
async function getLastOrder(deckId: string): Promise<number> {
  const { data, error } = await supabase
    .from("deck_cards")
    .select("sort_order")
    .eq("deck_id", deckId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle()

  if (error) throw new Error(error.message)
  return (data?.sort_order as number | undefined) ?? 0
}

/**
 * Creates the week's deck if needed and adds any suggested tasks it doesn't
 * have yet. Safe to repeat: existing cards, including removed ones, are left
 * as they are.
 */
export async function prepareDeck(weekOf: string): Promise<void> {
  const created = await supabase
    .from("decks")
    .upsert(
      { week_of: weekOf },
      { onConflict: "week_of", ignoreDuplicates: true },
    )
  if (created.error) throw new Error(created.error.message)

  const { data: deck, error: deckError } = await supabase
    .from("decks")
    .select("id")
    .eq("week_of", weekOf)
    .single()
  if (deckError) throw new Error(deckError.message)
  const deckId = deck.id as string
  await requireDraft(deckId)

  const [data, since, lastOrder] = await Promise.all([
    getProjectData(),
    getSuggestionsStart(),
    getLastOrder(deckId),
  ])

  const suggestions = suggestTasks(data, since)
  if (suggestions.length === 0) return

  const { error } = await supabase.from("deck_cards").upsert(
    suggestions.map(({ task }, index) => ({
      deck_id: deckId,
      kind: "task",
      task_id: task.id,
      sort_order: lastOrder + (index + 1) * 10,
    })),
    { onConflict: "deck_id,task_id", ignoreDuplicates: true },
  )
  if (error) throw new Error(error.message)
}

export async function updateDeck(
  deckId: string,
  updates: {
    title: string
    groupBy: DeckGrouping
    theme?: DeckTheme
    animation: DeckAnimation
  },
): Promise<void> {
  await requireDraft(deckId)
  const { error } = await supabase
    .from("decks")
    .update({
      title: updates.title,
      group_by: updates.groupBy,
      theme: updates.theme ?? null,
      animation: updates.animation,
    })
    .eq("id", deckId)
  if (error) throw new Error(error.message)
}

export async function updateDeckCard(
  deckId: string,
  cardId: string,
  updates: { headline: string; comment: string; label?: CardLabel },
): Promise<void> {
  await requireDraft(deckId)
  const { error } = await supabase
    .from("deck_cards")
    .update({
      headline: updates.headline,
      comment: updates.comment,
      label: updates.label ?? null,
    })
    .eq("id", cardId)
    .eq("deck_id", deckId)
  if (error) throw new Error(error.message)
}

/** Hides the card rather than deleting it, so it isn't suggested again. */
export async function removeDeckCard(
  deckId: string,
  cardId: string,
): Promise<void> {
  await requireDraft(deckId)
  const { error } = await supabase
    .from("deck_cards")
    .update({ hidden: true })
    .eq("id", cardId)
    .eq("deck_id", deckId)
  if (error) throw new Error(error.message)
}

/**
 * Adds a task to the end of the deck. If its card was removed earlier, this
 * brings it back with its headline, comment and label.
 */
export async function addTaskCard(
  deckId: string,
  taskId: string,
): Promise<void> {
  await requireDraft(deckId)
  const { error } = await supabase.from("deck_cards").upsert(
    {
      deck_id: deckId,
      kind: "task",
      task_id: taskId,
      hidden: false,
      sort_order: (await getLastOrder(deckId)) + 10,
    },
    { onConflict: "deck_id,task_id" },
  )
  if (error) throw new Error(error.message)
}

export async function addNoteCard(
  deckId: string,
  headline: string,
): Promise<void> {
  await requireDraft(deckId)
  const { error } = await supabase.from("deck_cards").insert({
    deck_id: deckId,
    kind: "note",
    headline,
    sort_order: (await getLastOrder(deckId)) + 10,
  })
  if (error) throw new Error(error.message)
}

/** Rewrites sort_order for a deck's cards from an ordered list of ids. */
export async function setDeckCardOrder(
  deckId: string,
  orderedIds: string[],
): Promise<void> {
  await requireDraft(deckId)
  const results = await Promise.all(
    orderedIds.map((id, index) =>
      supabase
        .from("deck_cards")
        .update({ sort_order: (index + 1) * 10 })
        .eq("id", id)
        .eq("deck_id", deckId),
    ),
  )
  for (const { error } of results) {
    if (error) throw new Error(error.message)
  }
}

/**
 * Locks the deck and saves copies of its tasks and numbers, so it keeps showing
 * what was actually presented.
 */
export async function markDeckPresented(deckId: string): Promise<void> {
  await requireDraft(deckId)

  const { data: row, error: weekError } = await supabase
    .from("decks")
    .select("week_of")
    .eq("id", deckId)
    .single()
  if (weekError) throw new Error(weekError.message)

  const [deck, summary] = await Promise.all([
    getDeck(row.week_of as string),
    getDeckSummary(),
  ])
  if (!deck) throw new Error("Deck not found")

  const results = await Promise.all(
    deck.cards
      .filter((card) => card.task)
      .map((card) =>
        supabase
          .from("deck_cards")
          .update({ snapshot: card.task })
          .eq("id", card.id),
      ),
  )
  for (const { error } of results) {
    if (error) throw new Error(error.message)
  }

  // Last, so a failure above leaves a draft that can be marked again.
  const { error } = await supabase
    .from("decks")
    .update({ snapshot: summary, presented_at: new Date().toISOString() })
    .eq("id", deckId)
    .is("presented_at", null)
  if (error) throw new Error(error.message)
}
