'use client'

import { useState } from 'react'
import { useLaunchChecklist } from '@/lib/lrc-system/useLaunchChecklist'
import { TASKS } from '@/lib/lrc-system/tasks'
import {
  RiSearchLine,
  RiRefreshLine,
  RiCheckLine,
  RiArrowDownSLine,
  RiFlag2Line,
  RiRocketLine,
  RiClipboardLine,
  RiCheckboxCircleLine,
  RiTimeLine,
  RiCloseLine,
  RiFileCopyLine,
  RiArrowRightSLine,
} from '@remixicon/react'
import type { TaskDefinition, TaskState, TaskStatus, CategoryProgress } from '@/lib/lrc-system/types'
import type { CategoryDefinition } from '@/lib/lrc-system/types'

// ─── Status config ───────────────────────────────────────────────────────────

const STATUS_DISPLAY: Record<TaskStatus, { label: string; color: string; bg: string }> = {
  not_started: { label: 'To Do',       color: 'text-text-tertiary',            bg: 'bg-surface-sunken' },
  in_progress: { label: 'In Progress', color: 'text-accent',                   bg: 'bg-accent/10' },
  complete:    { label: 'Done',        color: 'text-[var(--status-success)]',  bg: 'bg-[var(--status-success-bg)]' },
}

const EXEC_LABELS: Record<string, { label: string; style: string }> = {
  ai_assistant:  { label: 'AI',       style: 'text-accent bg-accent/10' },
  manual:        { label: 'Manual',   style: 'text-text-secondary bg-surface-sunken' },
  hybrid:        { label: 'Hybrid',   style: 'text-amber-700 bg-amber-50' },
  external_tool: { label: 'External', style: 'text-teal-700 bg-teal-50' },
}

const PRIORITY_STYLES: Record<string, string> = {
  critical: 'text-[var(--status-error)] bg-[var(--status-error-bg)]',
  high:     'text-amber-700 bg-amber-50',
  medium:   '',
  low:      '',
}

// ─── Task Row ────────────────────────────────────────────────────────────────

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
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)

  if (!taskState) return null

  const nextStatus: TaskStatus =
    taskState.status === 'not_started' ? 'in_progress' :
    taskState.status === 'in_progress' ? 'complete' : 'not_started'

  const execType = EXEC_LABELS[task.executionType] ?? EXEC_LABELS.manual
  const priorityStyle = task.priority ? PRIORITY_STYLES[task.priority] : ''
  const hasDetails = !!(task.aiPrompt || task.manualInstructions)

  function copyFullPrompt() {
    if (!task.aiPrompt) return
    const parts = [
      `Task: ${task.title}`,
      '',
      task.aiPrompt.context,
    ]
    if (task.aiPrompt.requirements && task.aiPrompt.requirements.length > 0) {
      parts.push('', 'Requirements:', ...task.aiPrompt.requirements.map((r) => `- ${r}`))
    }
    if (task.aiPrompt.technicalSpecs) {
      parts.push('', 'Technical Specs:', task.aiPrompt.technicalSpecs)
    }
    parts.push('', 'Acceptance Criteria:', ...task.aiPrompt.acceptanceCriteria.map((c) => `- ${c}`))
    if (task.aiPrompt.dependencies && task.aiPrompt.dependencies.length > 0) {
      parts.push('', 'Dependencies:', ...task.aiPrompt.dependencies.map((d) => `- ${d}`))
    }
    navigator.clipboard.writeText(parts.join('\n')).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div className="border-b border-border-subtle last:border-b-0">
      {/* Main row */}
      <div className="group flex items-start gap-3 px-5 py-3 hover:bg-blue-50/30 transition-colors">
        {/* Checkbox */}
        <button
          onClick={(e) => { e.stopPropagation(); onStatusChange(nextStatus) }}
          className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded flex items-center justify-center border-2 transition-all ${
            taskState.status === 'complete'
              ? 'bg-[var(--status-success)] border-[var(--status-success)] text-white'
              : taskState.status === 'in_progress'
              ? 'bg-accent/15 border-accent'
              : 'border-border-default hover:border-accent/50'
          }`}
          title={`Mark as ${nextStatus.replace('_', ' ')}`}
        >
          {taskState.status === 'complete' && <RiCheckLine size={12} />}
          {taskState.status === 'in_progress' && <span className="w-2 h-2 rounded-sm bg-accent" />}
        </button>

        {/* Content — clickable to expand */}
        <div className="flex-1 min-w-0 cursor-pointer" onClick={() => hasDetails && setExpanded(!expanded)}>
          {/* Title row */}
          <div className="flex items-center gap-2 flex-wrap">
            {hasDetails && (
              <RiArrowRightSLine
                size={13}
                className={`text-text-tertiary flex-shrink-0 transition-transform duration-150 ${expanded ? 'rotate-90' : ''}`}
              />
            )}
            <span className={`text-[13px] font-medium ${taskState.status === 'complete' ? 'text-text-tertiary line-through' : 'text-text-primary'}`}>
              {task.title}
            </span>
            {task.priority && ['critical', 'high'].includes(task.priority) && (
              <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${priorityStyle}`}>
                {task.priority}
              </span>
            )}
            <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded ${execType.style}`}>
              {execType.label}
            </span>
            {taskState.source === 'system' && taskState.status === 'complete' && (
              <span className="text-[9px] text-text-tertiary italic">auto-detected</span>
            )}
          </div>

          {/* AI prompt context — always visible as task description */}
          {task.aiPrompt && (
            <p className="text-[11px] text-text-secondary leading-relaxed mt-1 ml-[17px]">
              {task.aiPrompt.context}
            </p>
          )}

          {/* Acceptance criteria — always visible */}
          {task.aiPrompt && task.aiPrompt.acceptanceCriteria.length > 0 && (
            <div className="mt-1.5 ml-[17px] space-y-0.5">
              {task.aiPrompt.acceptanceCriteria.map((c, i) => (
                <div key={i} className="flex items-start gap-1.5 text-[10px] text-text-tertiary">
                  <RiCheckboxCircleLine size={11} className="text-[var(--status-success)] mt-0.5 flex-shrink-0" />
                  <span>{c}</span>
                </div>
              ))}
            </div>
          )}

          {/* Tags */}
          {task.tags && task.tags.length > 0 && (
            <div className="flex items-center gap-1 mt-1.5 flex-wrap ml-[17px]">
              {task.tags.slice(0, 5).map((tag) => (
                <span key={tag} className="text-[9px] text-text-tertiary bg-surface-sunken px-1.5 py-0.5 rounded">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
          {task.aiPrompt && (
            <button onClick={copyFullPrompt} className={`p-1.5 rounded-lg transition-colors ${copied ? 'text-[var(--status-success)] bg-[var(--status-success-bg)]' : 'text-text-tertiary hover:text-accent hover:bg-accent/10'}`} title={copied ? 'Copied!' : 'Copy AI prompt'}>
              {copied ? <RiCheckLine size={14} /> : <RiClipboardLine size={14} />}
            </button>
          )}
          <button
            onClick={onFlag}
            className={`p-1.5 rounded-lg transition-colors ${taskState.isFlagged ? 'text-[var(--status-error)]' : 'text-text-tertiary hover:text-[var(--status-warning)]'}`}
            title="Flag task"
          >
            <RiFlag2Line size={14} />
          </button>
        </div>
      </div>

      {/* Expanded detail panel */}
      {expanded && hasDetails && (
        <div className="px-5 pb-4 ml-8 mr-5">
          <div className="rounded-lg border border-border-subtle bg-surface-sunken/50 p-4 space-y-4">
            {/* AI Prompt */}
            {task.aiPrompt && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-[11px] font-bold text-accent uppercase tracking-wider">AI Implementation Prompt</h4>
                  <button
                    onClick={copyFullPrompt}
                    className={`inline-flex items-center gap-1 text-[10px] font-medium transition-colors ${copied ? 'text-[var(--status-success)]' : 'text-accent hover:text-accent-hover'}`}
                  >
                    {copied ? <RiCheckLine size={11} /> : <RiFileCopyLine size={11} />}
                    {copied ? 'Copied!' : 'Copy Prompt'}
                  </button>
                </div>

                {/* Context */}
                <div className="mb-3">
                  <p className="text-[11px] font-semibold text-text-secondary mb-1">Context</p>
                  <p className="text-[12px] text-text-secondary leading-relaxed bg-surface rounded-md px-3 py-2 border border-border-subtle">
                    {task.aiPrompt.context}
                  </p>
                </div>

                {/* Requirements */}
                {task.aiPrompt.requirements && task.aiPrompt.requirements.length > 0 && (
                  <div className="mb-3">
                    <p className="text-[11px] font-semibold text-text-secondary mb-1">Requirements</p>
                    <ul className="space-y-1">
                      {task.aiPrompt.requirements.map((r, i) => (
                        <li key={i} className="text-[12px] text-text-secondary flex items-start gap-1.5">
                          <span className="text-accent mt-0.5 flex-shrink-0">•</span>
                          {r}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Technical Specs */}
                {task.aiPrompt.technicalSpecs && (
                  <div className="mb-3">
                    <p className="text-[11px] font-semibold text-text-secondary mb-1">Technical Specs</p>
                    <p className="text-[12px] text-text-secondary bg-surface rounded-md px-3 py-2 border border-border-subtle font-mono leading-relaxed whitespace-pre-wrap">
                      {task.aiPrompt.technicalSpecs}
                    </p>
                  </div>
                )}

                {/* Acceptance Criteria */}
                <div className="mb-3">
                  <p className="text-[11px] font-semibold text-text-secondary mb-1">Acceptance Criteria</p>
                  <ul className="space-y-1">
                    {task.aiPrompt.acceptanceCriteria.map((c, i) => (
                      <li key={i} className="text-[12px] text-text-secondary flex items-start gap-1.5">
                        <RiCheckboxCircleLine size={13} className="text-[var(--status-success)] mt-0.5 flex-shrink-0" />
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Dependencies */}
                {task.aiPrompt.dependencies && task.aiPrompt.dependencies.length > 0 && (
                  <div>
                    <p className="text-[11px] font-semibold text-text-secondary mb-1">Dependencies</p>
                    <ul className="space-y-1">
                      {task.aiPrompt.dependencies.map((d, i) => (
                        <li key={i} className="text-[12px] text-text-tertiary flex items-start gap-1.5">
                          <span className="text-text-tertiary">→</span>
                          {d}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Manual Instructions */}
            {task.manualInstructions && (
              <div>
                <h4 className="text-[11px] font-bold text-teal-600 uppercase tracking-wider mb-2">Manual Instructions</h4>
                <p className="text-[12px] text-text-secondary mb-3">{task.manualInstructions.overview}</p>

                {task.manualInstructions.steps.length > 0 && (
                  <div className="space-y-2">
                    {task.manualInstructions.steps.map((step) => (
                      <div key={step.stepNumber} className="flex gap-2">
                        <span className="text-[11px] font-bold text-accent w-5 text-center flex-shrink-0 mt-0.5">{step.stepNumber}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-[12px] font-medium text-text-primary">{step.title}</p>
                          <p className="text-[11px] text-text-secondary mt-0.5">{step.description}</p>
                          {step.codeSnippet && (
                            <pre className="text-[11px] text-accent bg-surface rounded px-2 py-1.5 mt-1 border border-border-subtle overflow-x-auto font-mono">
                              {step.codeSnippet}
                            </pre>
                          )}
                          {step.warningMessage && (
                            <p className="text-[11px] text-[var(--status-warning)] mt-1">⚠ {step.warningMessage}</p>
                          )}
                          {step.successIndicator && (
                            <p className="text-[11px] text-[var(--status-success)] mt-1">✓ {step.successIndicator}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {task.manualInstructions.estimatedTime && (
                  <p className="text-[10px] text-text-tertiary mt-2 flex items-center gap-1">
                    <RiTimeLine size={11} />
                    Estimated: {task.manualInstructions.estimatedTime}
                  </p>
                )}
              </div>
            )}

            {/* Blocked by */}
            {task.blockedBy && task.blockedBy.length > 0 && (
              <div className="pt-2 border-t border-border-subtle">
                <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider mb-1">Blocked by</p>
                <div className="flex items-center gap-1 flex-wrap">
                  {task.blockedBy.map((id) => {
                    const dep = TASKS.find((t) => t.id === id)
                    return (
                      <span key={id} className="text-[10px] text-text-tertiary bg-surface-sunken px-2 py-0.5 rounded border border-border-subtle">
                        {dep?.title ?? id}
                      </span>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Category Section ────────────────────────────────────────────────────────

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
    <div className="bg-surface rounded-lg border border-border-default overflow-hidden">
      {/* Header */}
      <button
        onClick={onToggle}
        className="flex items-center gap-3 w-full px-5 py-4 hover:bg-surface-sunken/50 transition-colors text-left"
      >
        <RiArrowDownSLine
          size={16}
          className={`text-text-tertiary flex-shrink-0 transition-transform duration-200 ${isExpanded ? '' : '-rotate-90'}`}
        />
        <div className="flex-1 min-w-0">
          <p className="text-[14px] font-semibold text-text-primary">{category.name}</p>
          <p className="text-[11px] text-text-tertiary mt-0.5">{category.description}</p>
        </div>
        {/* Progress */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="w-24">
            <div className="h-1.5 bg-surface-sunken rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${progress.percentage}%`,
                  background: progress.percentage === 100 ? 'var(--status-success)' : 'var(--accent)',
                }}
              />
            </div>
          </div>
          <span className={`text-[12px] font-semibold tabular-nums w-10 text-right ${progress.percentage === 100 ? 'text-[var(--status-success)]' : 'text-text-secondary'}`}>
            {progress.completed}/{progress.total}
          </span>
        </div>
      </button>

      {/* Tasks */}
      {isExpanded && tasks.length > 0 && (
        <div className="border-t border-border-subtle">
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
        <div className="border-t border-border-subtle px-5 py-6 text-center">
          <p className="text-[12px] text-text-tertiary">No tasks match your filter.</p>
        </div>
      )}
    </div>
  )
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function LaunchChecklistPage() {
  const {
    state,
    searchQuery,
    setSearchQuery,
    filterStatus,
    setFilterStatus,
    setTaskStatus,
    flagTask,
    rescan,
    toggleCategory,
    overall,
    categoryProgress,
    getFilteredTasks,
    categories,
  } = useLaunchChecklist()

  if (!state) {
    return (
      <div className="min-h-screen bg-[#FDFCFA] flex items-center justify-center">
        <div className="text-sm text-text-secondary">Loading checklist…</div>
      </div>
    )
  }

  const scanSummary = {
    auto: Object.values(state.taskStates).filter((t) => t.status === 'complete' && t.source === 'system').length,
    manual: Object.values(state.taskStates).filter((t) => t.status === 'complete' && t.source === 'user').length,
  }

  return (
    <div className="min-h-screen bg-[#FDFCFA] px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2.5">
              <RiRocketLine size={20} className="text-accent" />
              <h1 className="text-2xl font-bold text-text-primary tracking-tight">Launch Readiness Checklist</h1>
            </div>
            <p className="mt-1 text-[13px] text-text-secondary">
              Track and verify all pre-launch requirements. {overall.total} tasks across {categories.length} categories.
            </p>
          </div>
          <button
            onClick={rescan}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-orange-500 via-pink-500 to-blue-500 px-4 py-2.5 text-sm font-medium text-white shadow-md hover:brightness-110 hover:shadow-lg transition-colors"
          >
            <RiRefreshLine size={16} />
            Rescan Project
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="bg-surface rounded-lg border border-border-default px-4 py-3">
          <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider">Overall</p>
          <p className="text-2xl font-bold text-text-primary mt-0.5 tabular-nums">{overall.percentage}%</p>
          <p className="text-[11px] text-text-tertiary">{overall.completed} of {overall.total}</p>
        </div>
        <div className="bg-surface rounded-lg border border-border-default px-4 py-3">
          <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider">Auto-detected</p>
          <p className="text-2xl font-bold text-[var(--status-success)] mt-0.5 tabular-nums">{scanSummary.auto}</p>
          <p className="text-[11px] text-text-tertiary">tasks verified</p>
        </div>
        <div className="bg-surface rounded-lg border border-border-default px-4 py-3">
          <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider">In Progress</p>
          <p className="text-2xl font-bold text-accent mt-0.5 tabular-nums">
            {Object.values(state.taskStates).filter((t) => t.status === 'in_progress').length}
          </p>
          <p className="text-[11px] text-text-tertiary">active tasks</p>
        </div>
        <div className="bg-surface rounded-lg border border-border-default px-4 py-3">
          <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-wider">Critical Left</p>
          <p className={`text-2xl font-bold mt-0.5 tabular-nums ${overall.criticalIncomplete > 0 ? 'text-[var(--status-error)]' : 'text-[var(--status-success)]'}`}>
            {overall.criticalIncomplete}
          </p>
          <p className="text-[11px] text-text-tertiary">blockers</p>
        </div>
      </div>

      {/* Overall progress bar */}
      <div className="bg-surface rounded-lg border border-border-default px-5 py-4 mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[12px] font-semibold text-text-secondary">Overall Progress</span>
          <span className="text-[13px] font-bold text-text-primary tabular-nums">{overall.percentage}%</span>
        </div>
        <div className="h-2.5 bg-surface-sunken rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${overall.percentage}%`,
              background: overall.percentage === 100
                ? 'var(--status-success)'
                : 'var(--accent)',
            }}
          />
        </div>
      </div>

      {/* Search + filter */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <RiSearchLine size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <input
            type="text"
            placeholder="Search tasks…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-border-default bg-surface pl-9 pr-3 py-2 text-[13px] text-text-primary placeholder-text-tertiary focus:border-accent focus:ring-2 focus:ring-accent/15 outline-none transition-all"
          />
        </div>
        <div className="flex gap-1">
          {(['all', 'not_started', 'in_progress', 'complete'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`text-[11px] font-medium px-3 py-1.5 rounded-lg transition-colors ${
                filterStatus === s
                  ? 'bg-accent text-white'
                  : 'bg-surface border border-border-default text-text-secondary hover:bg-surface-sunken'
              }`}
            >
              {s === 'all' ? 'All' : s === 'not_started' ? 'To Do' : s === 'in_progress' ? 'In Progress' : 'Done'}
            </button>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div className="space-y-3">
        {categories.map((cat) => {
          const progress = categoryProgress.find((p) => p.categoryId === cat.id) ?? {
            categoryId: cat.id, total: 0, completed: 0, inProgress: 0, notStarted: 0, percentage: 0,
          }
          return (
            <CategorySection
              key={cat.id}
              category={cat}
              progress={progress}
              isExpanded={state.expandedCategoryIds.includes(cat.id)}
              onToggle={() => toggleCategory(cat.id)}
              tasks={getFilteredTasks(cat.id)}
              taskStates={state.taskStates}
              onStatusChange={setTaskStatus}
              onFlag={flagTask}
            />
          )
        })}
      </div>
    </div>
  )
}
