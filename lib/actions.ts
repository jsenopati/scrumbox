"use server"

import { revalidatePath } from "next/cache"
import { requireRole } from "@/lib/session"
import {
  addTaskList,
  updateTaskList,
  deleteTaskList,
  archiveTaskList,
  unarchiveTaskList,
  addTask,
  updateTask,
  deleteTask,
  updateTaskNotes,
  addChecklistItem,
  setChecklistItemChecked,
  deleteChecklistItem,
  setChecklistItemOrder,
  addTeamMember,
  deleteTeamMember,
  setTaskListArrangement,
  setTaskOrder,
  type Task,
  type TaskList,
} from "@/lib/data"
import {
  CARD_LABELS,
  DECK_ANIMATIONS,
  DECK_GROUPINGS,
  DECK_THEMES,
  addNoteCard,
  addTaskCard,
  markDeckPresented,
  prepareDeck,
  removeDeckCard,
  setDeckCardOrder,
  updateDeck,
  updateDeckCard,
} from "@/lib/decks"
import { isMonday } from "@/lib/week"

function str(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === "string" ? value.trim() : ""
}

function optionalStr(formData: FormData, key: string): string | undefined {
  const value = str(formData, key)
  return value.length > 0 ? value : undefined
}

function parseTags(formData: FormData): string[] {
  return str(formData, "tags")
    .split(",")
    .map((t) => t.trim())
    .filter((t) => t.length > 0)
}

function parseAssignees(formData: FormData): string[] {
  return (formData.getAll("assignee") as string[]).filter((v) => v.length > 0)
}

function parseChecklistItems(formData: FormData): string[] {
  return (formData.getAll("checklistItem") as string[])
    .map((v) => v.trim())
    .filter((v) => v.length > 0)
}

function parseStatus(formData: FormData): Task["status"] {
  const value = str(formData, "status")
  return value === "in-progress" || value === "completed"
    ? value
    : "not-started"
}

function parsePriority(formData: FormData): Task["priority"] {
  const value = str(formData, "priority")
  if (
    value === "asap" ||
    value === "high" ||
    value === "low" ||
    value === "backlog"
  )
    return value
  return "medium"
}

function parseSection(
  formData: FormData,
): "focus" | "upnext" | "concurrent" | "backlog" {
  const value = str(formData, "section")
  if (value === "upnext" || value === "concurrent" || value === "backlog")
    return value
  return "focus"
}

function parseStoryPoints(formData: FormData): number | null {
  if (formData.get("trackStoryPoints") == null) return null
  const points = Number.parseInt(str(formData, "storyPoints"), 10)
  return Number.isFinite(points) ? points : 0
}

function parseSortOrder(formData: FormData): number | undefined {
  const value = str(formData, "sortOrder")
  if (!value) return undefined
  const n = Number.parseInt(value, 10)
  return Number.isFinite(n) && n >= 0 ? n : undefined
}

// --- task list actions ------------------------------------------------------

export async function createTaskListAction(formData: FormData) {
  await requireRole("editor")

  const name = str(formData, "name")
  if (!name) throw new Error("Task list name is required")

  await addTaskList({
    name,
    description: str(formData, "description"),
    sprint: optionalStr(formData, "sprint"),
    startDate: optionalStr(formData, "startDate"),
    endDate: optionalStr(formData, "endDate"),
    section: parseSection(formData),
    sortOrder: 0,
  })

  revalidatePath("/dashboard")
}

export async function updateTaskListAction(formData: FormData) {
  await requireRole("editor")

  const id = str(formData, "id")
  if (!id) throw new Error("Task list id is required")

  await updateTaskList(id, {
    name: str(formData, "name"),
    description: str(formData, "description"),
    sprint: optionalStr(formData, "sprint"),
    startDate: optionalStr(formData, "startDate"),
    endDate: optionalStr(formData, "endDate"),
    section: parseSection(formData),
  })

  revalidatePath("/dashboard")
}

export async function deleteTaskListAction(formData: FormData) {
  await requireRole("editor")

  const id = str(formData, "id")
  if (!id) throw new Error("Task list id is required")

  await deleteTaskList(id)

  revalidatePath("/dashboard")
}

export async function archiveTaskListAction(formData: FormData) {
  await requireRole("editor")

  const id = str(formData, "id")
  if (!id) throw new Error("Task list id is required")

  await archiveTaskList(id)

  revalidatePath("/dashboard")
}

export async function unarchiveTaskListAction(formData: FormData) {
  await requireRole("editor")

  const id = str(formData, "id")
  if (!id) throw new Error("Task list id is required")

  await unarchiveTaskList(id)

  revalidatePath("/dashboard")
}

// --- task actions -----------------------------------------------------------

export async function createTaskAction(formData: FormData) {
  await requireRole("editor")

  const taskListId = str(formData, "taskListId")
  if (!taskListId) throw new Error("Task list id is required")

  const title = str(formData, "title")
  if (!title) throw new Error("Task title is required")

  const created = await addTask(taskListId, {
    title,
    description: str(formData, "description"),
    assignees: parseAssignees(formData),
    storyPoints: parseStoryPoints(formData),
    status: parseStatus(formData),
    priority: parsePriority(formData),
    dueDate: optionalStr(formData, "dueDate"),
    tags: parseTags(formData),
  })

  const notes = str(formData, "notes")
  if (notes) await updateTaskNotes(created.id, notes)

  for (const content of parseChecklistItems(formData)) {
    await addChecklistItem(created.id, content)
  }

  revalidatePath("/dashboard")
}

export async function updateTaskAction(formData: FormData) {
  await requireRole("editor")

  const taskListId = str(formData, "taskListId")
  const taskId = str(formData, "taskId")
  if (!taskListId || !taskId) {
    throw new Error("Task list id and task id are required")
  }

  await updateTask(taskListId, taskId, {
    title: str(formData, "title"),
    description: str(formData, "description"),
    assignees: parseAssignees(formData),
    storyPoints: parseStoryPoints(formData),
    status: parseStatus(formData),
    priority: parsePriority(formData),
    dueDate: optionalStr(formData, "dueDate"),
    tags: parseTags(formData),
    sortOrder: parseSortOrder(formData),
  })

  revalidatePath("/dashboard")
}

export async function deleteTaskAction(formData: FormData) {
  await requireRole("editor")

  const taskListId = str(formData, "taskListId")
  const taskId = str(formData, "taskId")
  if (!taskListId || !taskId) {
    throw new Error("Task list id and task id are required")
  }

  await deleteTask(taskListId, taskId)

  revalidatePath("/dashboard")
}

// --- checklist + notes actions ---------------------------------------------

export async function updateTaskNotesAction(taskId: string, notes: string) {
  await requireRole("editor")
  if (!taskId) throw new Error("Task id is required")
  await updateTaskNotes(taskId, notes)
  revalidatePath("/dashboard")
}

export async function addChecklistItemAction(taskId: string, content: string) {
  await requireRole("editor")
  if (!taskId) throw new Error("Task id is required")
  const trimmed = content.trim()
  if (!trimmed) throw new Error("Checklist item text is required")
  await addChecklistItem(taskId, trimmed)
  revalidatePath("/dashboard")
}

export async function toggleChecklistItemAction(
  itemId: string,
  checked: boolean,
) {
  await requireRole("editor")
  if (!itemId) throw new Error("Checklist item id is required")
  await setChecklistItemChecked(itemId, checked)
  revalidatePath("/dashboard")
}

export async function deleteChecklistItemAction(itemId: string) {
  await requireRole("editor")
  if (!itemId) throw new Error("Checklist item id is required")
  await deleteChecklistItem(itemId)
  revalidatePath("/dashboard")
}

export async function reorderChecklistItemsAction(
  taskId: string,
  orderedIds: string[],
) {
  await requireRole("editor")
  if (!taskId) throw new Error("Task id is required")
  if (!Array.isArray(orderedIds) || orderedIds.length === 0) return
  await setChecklistItemOrder(taskId, orderedIds)
  revalidatePath("/dashboard")
}

// --- team member actions ----------------------------------------------------

export async function addTeamMemberAction(formData: FormData) {
  await requireRole("editor")

  const name = str(formData, "name")
  if (!name) throw new Error("Name is required")

  await addTeamMember(name)

  revalidatePath("/dashboard")
}

export async function deleteTeamMemberAction(formData: FormData) {
  await requireRole("editor")

  const id = str(formData, "id")
  if (!id) throw new Error("Team member id is required")

  await deleteTeamMember(id)

  revalidatePath("/dashboard")
}

// --- reorder actions (removed) ---------------------------------------------

// --- drag and drop reorder (index-based) ------------------------------------

export async function reorderTaskListsAction(
  arrangement: { id: string; section: TaskList["section"] }[],
) {
  await requireRole("editor")
  if (!Array.isArray(arrangement) || arrangement.length === 0) return
  await setTaskListArrangement(arrangement)
  revalidatePath("/dashboard")
}

export async function reorderTasksAction(
  taskListId: string,
  steps: string[][],
) {
  await requireRole("editor")
  if (!taskListId) throw new Error("Task list id is required")
  if (!Array.isArray(steps) || steps.length === 0) return
  await setTaskOrder(taskListId, steps)
  revalidatePath("/dashboard")
}

// --- deck actions -----------------------------------------------------------

function revalidateDeck() {
  revalidatePath("/present")
  revalidatePath("/present/setup")
  revalidatePath("/present/history")
}

/** Creates the week's deck, or adds new suggestions to an existing one. */
export async function prepareDeckAction(formData: FormData) {
  await requireRole("editor")

  const weekOf = str(formData, "weekOf")
  if (!isMonday(weekOf)) throw new Error("Week must be the date of a Monday")

  await prepareDeck(weekOf)

  revalidateDeck()
}

export async function updateDeckAction(formData: FormData) {
  await requireRole("editor")

  const deckId = str(formData, "deckId")
  if (!deckId) throw new Error("Deck id is required")

  const groupBy = str(formData, "groupBy")
  const theme = str(formData, "theme")
  const animation = str(formData, "animation")
  await updateDeck(deckId, {
    title: str(formData, "title"),
    groupBy: DECK_GROUPINGS.find((g) => g === groupBy) ?? "none",
    theme: DECK_THEMES.find((t) => t === theme),
    animation: DECK_ANIMATIONS.find((a) => a === animation) ?? "fly",
  })

  revalidateDeck()
}

export async function updateDeckCardAction(formData: FormData) {
  await requireRole("editor")

  const deckId = str(formData, "deckId")
  const cardId = str(formData, "cardId")
  if (!deckId || !cardId) throw new Error("Deck id and card id are required")

  const label = str(formData, "label")
  await updateDeckCard(deckId, cardId, {
    headline: str(formData, "headline"),
    comment: str(formData, "comment"),
    label: CARD_LABELS.find((l) => l === label),
  })

  revalidateDeck()
}

export async function removeDeckCardAction(formData: FormData) {
  await requireRole("editor")

  const deckId = str(formData, "deckId")
  const cardId = str(formData, "cardId")
  if (!deckId || !cardId) throw new Error("Deck id and card id are required")

  await removeDeckCard(deckId, cardId)

  revalidateDeck()
}

export async function addTaskCardAction(deckId: string, taskId: string) {
  await requireRole("editor")
  if (!deckId || !taskId) throw new Error("Deck id and task id are required")
  await addTaskCard(deckId, taskId)
  revalidateDeck()
}

export async function addNoteCardAction(deckId: string, headline: string) {
  await requireRole("editor")
  if (!deckId) throw new Error("Deck id is required")
  const trimmed = headline.trim()
  if (!trimmed) throw new Error("Card text is required")
  await addNoteCard(deckId, trimmed)
  revalidateDeck()
}

export async function reorderDeckCardsAction(
  deckId: string,
  orderedIds: string[],
) {
  await requireRole("editor")
  if (!deckId) throw new Error("Deck id is required")
  if (!Array.isArray(orderedIds) || orderedIds.length === 0) return
  await setDeckCardOrder(deckId, orderedIds)
  revalidateDeck()
}

export async function markDeckPresentedAction(deckId: string) {
  await requireRole("editor")
  if (!deckId) throw new Error("Deck id is required")
  await markDeckPresented(deckId)
  revalidateDeck()
}
