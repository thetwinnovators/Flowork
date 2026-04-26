'use client'

import { useEffect, useRef } from 'react'
import {
  RiCloseLine,
  RiSearchLine,
  RiRefreshLine,
  RiCheckLine,
  RiArrowDownSLine,
  RiFlag2Line,
  RiRocketLine,
  RiClipboardLine,
} from '@remixicon/react'
import type { TaskDefinition, TaskState, TaskStatus, CategoryProgress } from '@/lib/lrc-system/types'
import type { CategoryDefinition } from '@/lib/lrc-system/types'

// ─── Status config ───────────────────────────────────────────────────────────

const STATUS_DISPLAY: Record<TaskStatus, { label: string; dot: string; bg: string }> = {
  not_started: { label: 'To Do',       dot: 'bg-border-default', bg: 'bg-surface-sunken' },
  in_progress: { label: 'In Progress', dot: 'bg-accent',          bg: 'bg-accent/10' },
  complete:    { label: 'Done',        dot: 'bg-[var(--status-success)]', bg: 'bg-[var(--status-success-bg)]' },
}

const EXEC_TYPE_LABELS: Record<string, { label: string; color: string }> = {
  ai_assistant:  { label: 'AI',      color: 'text-accent bg-accent/10' },
  manual:        { label: 'Manual',  color: 'text-text-secondary bg-surface-sunken' },
  hybrid:        { label: 'Hybrid',  color: 'text-amber-700 bg-amber-50' },
  external_tool: { label: 'External',color: 'text-teal-700 bg-teal-50' },
}

// ─── Props ───────────────────────────────────────────────────────────────────

interface DrawerProps {
  isOpen: boolean
  onClose: () => void
  categories: CategoryDefinition[]
  categoryProgress: CategoryProgress[]
  expandedCategoryIds: string[]
  toggleCategory: (id: string) => void
  getFilteredTasks: (categoryId: string) => TaskDefinition[]
  taskStates: Record<string, TaskState>
  setTaskStatus: (taskId: string, status: TaskStatus) => void
  flagTask: (taskId: string) => void
  searchQuery: string
  setSearchQuery: (q: string) => void
  filterStatus: TaskStatus | 'all'
  setFilterStatus: (s: TaskStatus | 'all') => void
  rescan: () => void
  overall: { total: number; completed: number; percentage: number; criticalIncomplete: number }
}

// ─── Task row ────────────────────────────────────────────────────────────────

function TaskRow({
  task,
  taskState,
  onStatusChange,
  onFlag,
}: {
  task: TaskDefinition
  taskState: TaskState | undefined
  onStatusChange: (status: TaskStatus) => void
  onFlag: () => void
}) {
  if (!taskState) return null

  const status = STATUS_DISPLAY[taskState.status]
  const execType = EXEC_TYPE_LABELS[task.executionType] ?? EXEC_TYPE_LABELS.manual
  const nextStatus: TaskStatus =
    taskState.status === 'not_started' ? 'in_progress' :
    taskState.status === 'in_progress' ? 'complete' : 'not_started'

  function copyPrompt() {
    const text = task.aiPrompt
      ? `${task.aiPrompt.context}\n\nAcceptance criteria:\n${task.aiPrompt.acceptanceCriteria.map(c => `- ${c}`).join('\n')}`
      : task.title
    navigator.clipboard.writeText(text)
  }

  return (
    <div className="group flex items-start gap-2.5 px-4 py-2.5 hover:bg-blue-50/30 transition-colors">
      {/* Status toggle */}
      <button
        onClick={() => onStatusChange(nextStatus)}
        className={`mt-0.5 w-4.5 h-4.5 rounded flex items-center justify-center flex-shrink-0 border transition-colors ${
          taskState.status === 'complete'
            ? 'bg-[var(--status-success)] border-[var(--status-success)] text-white'
            : taskState.status === 'in_progress'
            ? 'bg-accent/20 border-accent'
            : 'border-border-default hover:border-accent/50'
        }`}
        title={`Mark as ${nextStatus.replace('_', ' ')}`}
        style={{ width: 18, height: 18 }}
      >
        {taskState.status === 'complete' && <RiCheckLine size={11} />}
        {taskState.status === 'in_progress' && <span className="w-2 h-2 rounded-sm bg-accent" />}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className={`text-[12px] font-medium leading-tight ${taskState.status === 'complete' ? 'text-text-tertiary line-through' : 'text-text-primary'}`}>
            {task.title}
          </span>
          {task.priority === 'critical' && (
            <span className="text-[9px] font-bold text-[var(--status-error)] bg-[var(--status-error-bg)] px-1 py-0.5 rounded uppercase">Critical</span>
          )}
        </div>
        <div className="flex items-center gap-1.5 mt-1">
          <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded ${execType.color}`}>{execType.label}</span>
          {taskState.source === 'system' && taskState.status === 'complete' && (
            <span className="text-[9px] text-text-tertiary">Auto-detected</span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
        {task.aiPrompt && (
          <button onClick={copyPrompt} className="p-1 rounded text-text-tertiary hover:text-accent hover:bg-accent/10 transition-colors" title="Copy AI prompt">
            <RiClipboardLine size={12} />
          </button>
        )}
        <button onClick={onFlag} className={`p-1 rounded transition-colors ${taskState.isFlagged ? 'text-[var(--status-error)]' : 'text-text-tertiary hover:text-[var(--status-warning)]'}`} title="Flag">
          <RiFlag2Line size={12} />
        </button>
      </div>
    </div>
  )
}

// ─── Category section ────────────────────────────────────────────────────────

function CategorySection({
  category,
  progress,
  isExpanded,
  onToggle,
  tasks,
  taskStates,
  onStatusChange,
  onFlag,
}: {
  category: CategoryDefinition
  progress: CategoryProgress
  isExpanded: boolean
  onToggle: () => void
  tasks: TaskDefinition[]
  taskStates: Record<string, TaskState>
  onStatusChange: (taskId: string, status: TaskStatus) => void
  onFlag: (taskId: string) => void
}) {
  return (
    <div className="border-b border-border-subtle last:border-b-0">
      {/* Header */}
      <button
        onClick={onToggle}
        className="flex items-center gap-3 w-full px-4 py-3 hover:bg-surface-sunken/50 transition-colors text-left"
      >
        <RiArrowDownSLine
          size={14}
          className={`text-text-tertiary flex-shrink-0 transition-transform duration-200 ${isExpanded ? '' : '-rotate-90'}`}
        />
        <div className="flex-1 min-w-0">
          <p className="text-[12px] font-semibold text-text-primary">{category.name}</p>
          <p className="text-[10px] text-text-tertiary mt-0.5">{progress.completed}/{progress.total} tasks</p>
        </div>
        {/* Progress bar */}
        <div className="w-16 flex-shrink-0">
          <div className="h-1.5 bg-surface-sunken rounded-full overflow-hidden">
            <div
              className="h-full bg-accent rounded-full transition-all duration-300"
              style={{ width: `${progress.percentage}%` }}
            />
          </div>
          <p className="text-[9px] text-text-tertiary text-right mt-0.5">{progress.percentage}%</p>
        </div>
      </button>

      {/* Tasks */}
      {isExpanded && tasks.length > 0 && (
        <div className="pb-1">
          {tasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              taskState={taskStates[task.id]}
              onStatusChange={(status) => onStatusChange(task.id, status)}
              onFlag={() => onFlag(task.id)}
            />
          ))}
        </div>
      )}

      {isExpanded && tasks.length === 0 && (
        <div className="px-4 py-4 text-center">
          <p className="text-[11px] text-text-tertiary">No tasks match your filter.</p>
        </div>
      )}
    </div>
  )
}

// ─── Main drawer ─────────────────────────────────────────────────────────────

export function LaunchChecklistDrawer(props: DrawerProps) {
  const {
    isOpen, onClose, categories, categoryProgress, expandedCategoryIds,
    toggleCategory, getFilteredTasks, taskStates, setTaskStatus, flagTask,
    searchQuery, setSearchQuery, filterStatus, setFilterStatus, rescan, overall,
  } = props

  const drawerRef = useRef<HTMLDivElement>(null)

  // Trap focus / close on Escape
  useEffect(() => {
    if (!isOpen) return
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/20 z-[60]" onClick={onClose} />

      {/* Drawer panel */}
      <div
        ref={drawerRef}
        className="fixed left-0 top-0 bottom-0 w-[420px] max-w-[90vw] bg-surface border-r border-border-default shadow-2xl z-[61] flex flex-col"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-border-subtle flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <RiRocketLine size={16} className="text-accent flex-shrink-0" />
              <h2 className="text-[15px] font-semibold text-text-primary">Launch Readiness</h2>
            </div>
            <p className="text-[11px] text-text-tertiary mt-0.5">
              {overall.completed}/{overall.total} tasks · {overall.percentage}% complete
            </p>
          </div>
          <button onClick={rescan} className="p-1.5 rounded-lg text-text-tertiary hover:text-accent hover:bg-accent/10 transition-colors" title="Rescan project">
            <RiRefreshLine size={16} />
          </button>
          <button onClick={onClose} className="p-1.5 rounded-lg text-text-tertiary hover:text-text-primary hover:bg-surface-sunken transition-colors">
            <RiCloseLine size={16} />
          </button>
        </div>

        {/* Overall progress */}
        <div className="px-5 py-3 border-b border-border-subtle">
          <div className="h-2 bg-surface-sunken rounded-full overflow-hidden">
            <div
              className="h-full bg-accent rounded-full transition-all duration-500"
              style={{ width: `${overall.percentage}%` }}
            />
          </div>
          {overall.criticalIncomplete > 0 && (
            <p className="text-[10px] text-[var(--status-error)] font-medium mt-1.5">
              {overall.criticalIncomplete} critical task{overall.criticalIncomplete !== 1 ? 's' : ''} remaining
            </p>
          )}
        </div>

        {/* Search + filter */}
        <div className="px-5 py-3 border-b border-border-subtle space-y-2">
          <div className="relative">
            <RiSearchLine size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
            <input
              type="text"
              placeholder="Search tasks…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-border-default bg-surface pl-8 pr-3 py-1.5 text-[12px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-1 focus:ring-accent/15 outline-none transition-all"
            />
          </div>
          <div className="flex gap-1">
            {(['all', 'not_started', 'in_progress', 'complete'] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`text-[10px] font-medium px-2 py-1 rounded-md transition-colors ${
                  filterStatus === s
                    ? 'bg-accent text-white'
                    : 'bg-surface-sunken text-text-tertiary hover:text-text-secondary'
                }`}
              >
                {s === 'all' ? 'All' : s === 'not_started' ? 'To Do' : s === 'in_progress' ? 'In Progress' : 'Done'}
              </button>
            ))}
          </div>
        </div>

        {/* Category list */}
        <div className="flex-1 overflow-y-auto">
          {categories.map((cat) => {
            const progress = categoryProgress.find((p) => p.categoryId === cat.id) ?? {
              categoryId: cat.id, total: 0, completed: 0, inProgress: 0, notStarted: 0, percentage: 0,
            }
            return (
              <CategorySection
                key={cat.id}
                category={cat}
                progress={progress}
                isExpanded={expandedCategoryIds.includes(cat.id)}
                onToggle={() => toggleCategory(cat.id)}
                tasks={getFilteredTasks(cat.id)}
                taskStates={taskStates}
                onStatusChange={setTaskStatus}
                onFlag={flagTask}
              />
            )
          })}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-border-subtle bg-surface-sunken">
          <p className="text-[10px] text-text-tertiary text-center">
            Flowerk.io Launch Readiness Checklist · v1.0
          </p>
        </div>
      </div>
    </>
  )
}
