import type { ChecklistStorage, TaskState, TaskStatus, TaskSource } from './types'
import { TASKS } from './tasks'
import { CATEGORIES } from './categories'

const STORAGE_VERSION = '1.0.0'
const PROJECT_ID = 'flowstate-main'
const LOCALSTORAGE_KEY = `lrc_${PROJECT_ID}`

// ─── Default state factory ───────────────────────────────────────────────────

export function createDefaultStorage(): ChecklistStorage {
  const taskStates: Record<string, TaskState> = {}

  for (const task of TASKS) {
    taskStates[task.id] = {
      id: task.id,
      label: task.title,
      status: 'not_started',
      source: 'system',
      isFlagged: false,
      lastUpdatedAt: new Date().toISOString(),
      categoryId: task.categoryId,
    }
  }

  return {
    projectId: PROJECT_ID,
    projectName: 'Flowerk.io',
    taskStates,
    customTasks: [],
    expandedCategoryIds: [CATEGORIES[0]?.id ?? ''],
    lastUpdated: new Date().toISOString(),
    version: STORAGE_VERSION,
  }
}

// ─── Load from localStorage (dev fallback) ───────────────────────────────────

export function loadChecklistFromLocal(): ChecklistStorage | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(LOCALSTORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as ChecklistStorage
    // Merge any new tasks that were added since last save
    return mergeWithDefaults(parsed)
  } catch {
    return null
  }
}

export function saveChecklistToLocal(state: ChecklistStorage): void {
  if (typeof window === 'undefined') return
  try {
    state.lastUpdated = new Date().toISOString()
    localStorage.setItem(LOCALSTORAGE_KEY, JSON.stringify(state))
  } catch {
    // localStorage full or unavailable
  }
}

// ─── Merge saved state with latest task catalog ──────────────────────────────
// Handles new tasks added to the catalog that weren't in the user's saved state

function mergeWithDefaults(saved: ChecklistStorage): ChecklistStorage {
  const merged = { ...saved }
  for (const task of TASKS) {
    if (!merged.taskStates[task.id]) {
      merged.taskStates[task.id] = {
        id: task.id,
        label: task.title,
        status: 'not_started',
        source: 'system',
        isFlagged: false,
        lastUpdatedAt: new Date().toISOString(),
        categoryId: task.categoryId,
      }
    }
  }
  return merged
}

// ─── Update helpers ──────────────────────────────────────────────────────────

export function updateTaskStatus(
  state: ChecklistStorage,
  taskId: string,
  status: TaskStatus,
  source: TaskSource = 'user'
): ChecklistStorage {
  const existing = state.taskStates[taskId]
  if (!existing) return state

  return {
    ...state,
    taskStates: {
      ...state.taskStates,
      [taskId]: {
        ...existing,
        status,
        source,
        lastUpdatedAt: new Date().toISOString(),
        completedAt: status === 'complete' ? new Date().toISOString() : existing.completedAt,
      },
    },
    lastUpdated: new Date().toISOString(),
  }
}

export function updateTaskNotes(
  state: ChecklistStorage,
  taskId: string,
  notes: string
): ChecklistStorage {
  const existing = state.taskStates[taskId]
  if (!existing) return state

  return {
    ...state,
    taskStates: {
      ...state.taskStates,
      [taskId]: {
        ...existing,
        notes,
        lastUpdatedAt: new Date().toISOString(),
      },
    },
    lastUpdated: new Date().toISOString(),
  }
}

export function toggleTaskFlag(
  state: ChecklistStorage,
  taskId: string
): ChecklistStorage {
  const existing = state.taskStates[taskId]
  if (!existing) return state

  return {
    ...state,
    taskStates: {
      ...state.taskStates,
      [taskId]: {
        ...existing,
        isFlagged: !existing.isFlagged,
        lastUpdatedAt: new Date().toISOString(),
      },
    },
    lastUpdated: new Date().toISOString(),
  }
}

// ─── Progress computation ────────────────────────────────────────────────────

export function computeCategoryProgress(state: ChecklistStorage, categoryId: string) {
  const tasks = Object.values(state.taskStates).filter((t) => t.categoryId === categoryId)
  const total = tasks.length
  const completed = tasks.filter((t) => t.status === 'complete').length
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length
  const notStarted = tasks.filter((t) => t.status === 'not_started').length
  return {
    categoryId,
    total,
    completed,
    inProgress,
    notStarted,
    percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
  }
}

export function computeOverallProgress(state: ChecklistStorage) {
  const all = Object.values(state.taskStates)
  const total = all.length
  const completed = all.filter((t) => t.status === 'complete').length
  const critical = all.filter((t) => {
    const def = TASKS.find((d) => d.id === t.id)
    return def?.priority === 'critical' && t.status !== 'complete'
  })
  return {
    total,
    completed,
    percentage: total > 0 ? Math.round((completed / total) * 100) : 0,
    criticalIncomplete: critical.length,
  }
}
