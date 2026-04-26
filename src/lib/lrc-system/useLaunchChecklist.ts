'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import type { ChecklistStorage, TaskStatus, TaskSource } from './types'
import {
  createDefaultStorage,
  loadChecklistFromLocal,
  saveChecklistToLocal,
  updateTaskStatus,
  updateTaskNotes,
  toggleTaskFlag,
  computeCategoryProgress,
  computeOverallProgress,
} from './storage'
import { runAutoCheckScan, getScanSummary } from './autoCheck'
import { CATEGORIES } from './categories'
import { TASKS } from './tasks'

const DEBOUNCE_MS = 500

export function useLaunchChecklist() {
  const [state, setState] = useState<ChecklistStorage | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'all'>('all')
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // ── Load on mount ──────────────────────────────────────────────────────────
  useEffect(() => {
    let initial = loadChecklistFromLocal()
    if (!initial) {
      initial = createDefaultStorage()
    }
    // Run auto-check scan on load
    const scanned = runAutoCheckScan(initial)
    setState(scanned)
    saveChecklistToLocal(scanned)
  }, [])

  // ── Debounced save ─────────────────────────────────────────────────────────
  const debouncedSave = useCallback((newState: ChecklistStorage) => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    saveTimerRef.current = setTimeout(() => {
      saveChecklistToLocal(newState)
    }, DEBOUNCE_MS)
  }, [])

  // ── Actions ────────────────────────────────────────────────────────────────

  const setTaskStatus = useCallback((taskId: string, status: TaskStatus, source: TaskSource = 'user') => {
    setState((prev) => {
      if (!prev) return prev
      const next = updateTaskStatus(prev, taskId, status, source)
      debouncedSave(next)
      return next
    })
  }, [debouncedSave])

  const setTaskNotes = useCallback((taskId: string, notes: string) => {
    setState((prev) => {
      if (!prev) return prev
      const next = updateTaskNotes(prev, taskId, notes)
      debouncedSave(next)
      return next
    })
  }, [debouncedSave])

  const flagTask = useCallback((taskId: string) => {
    setState((prev) => {
      if (!prev) return prev
      const next = toggleTaskFlag(prev, taskId)
      debouncedSave(next)
      return next
    })
  }, [debouncedSave])

  const rescan = useCallback(() => {
    // Full reset + rescan: create fresh state from catalog, then auto-check
    const fresh = createDefaultStorage()
    const scanned = runAutoCheckScan(fresh)
    setState(scanned)
    saveChecklistToLocal(scanned)
  }, [])

  const toggleCategory = useCallback((categoryId: string) => {
    setState((prev) => {
      if (!prev) return prev
      const expanded = prev.expandedCategoryIds.includes(categoryId)
        ? prev.expandedCategoryIds.filter((id) => id !== categoryId)
        : [...prev.expandedCategoryIds, categoryId]
      const next = { ...prev, expandedCategoryIds: expanded }
      debouncedSave(next)
      return next
    })
  }, [debouncedSave])

  // ── Computed values ────────────────────────────────────────────────────────

  const overall = state ? computeOverallProgress(state) : { total: 0, completed: 0, percentage: 0, criticalIncomplete: 0 }

  const categoryProgress = CATEGORIES.map((cat) =>
    state ? computeCategoryProgress(state, cat.id) : { categoryId: cat.id, total: 0, completed: 0, inProgress: 0, notStarted: 0, percentage: 0 }
  )

  const scanSummary = state ? getScanSummary(state) : null

  // ── Filtered tasks ─────────────────────────────────────────────────────────

  const getFilteredTasks = useCallback((categoryId: string) => {
    if (!state) return []
    const catTasks = TASKS.filter((t) => t.categoryId === categoryId)
    return catTasks.filter((task) => {
      const taskState = state.taskStates[task.id]
      if (!taskState) return false
      // Status filter
      if (filterStatus !== 'all' && taskState.status !== filterStatus) return false
      // Search filter
      if (searchQuery) {
        const q = searchQuery.toLowerCase()
        const matchesTitle = task.title.toLowerCase().includes(q)
        const matchesTags = task.tags?.some((tag) => tag.toLowerCase().includes(q))
        if (!matchesTitle && !matchesTags) return false
      }
      return true
    })
  }, [state, filterStatus, searchQuery])

  return {
    state,
    isOpen,
    setIsOpen,
    searchQuery,
    setSearchQuery,
    filterStatus,
    setFilterStatus,
    setTaskStatus,
    setTaskNotes,
    flagTask,
    rescan,
    toggleCategory,
    overall,
    categoryProgress,
    scanSummary,
    getFilteredTasks,
    categories: CATEGORIES,
    taskDefinitions: TASKS,
  }
}
