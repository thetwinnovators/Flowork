// ─── Launch Readiness Checklist — Type Definitions ───────────────────────────

export type TaskStatus = 'not_started' | 'in_progress' | 'complete'
export type TaskSource = 'user' | 'system'
export type TaskExecutionType = 'ai_assistant' | 'manual' | 'external_tool' | 'hybrid'
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical'
export type SkillLevel = 'beginner' | 'intermediate' | 'advanced'

// ─── Auto-check rules ────────────────────────────────────────────────────────

export type AutoCheckRuleType =
  | 'file_exists'
  | 'route_exists'
  | 'text_match'
  | 'export_exists'
  | 'supabase_table'
  | 'env_var'
  | 'test_exists'
  | 'custom'

export interface TaskAutoCheckRule {
  taskId: string
  type: AutoCheckRuleType
  target?: string
  matcher?: string
  customEvaluator?: () => Promise<boolean>
}

// ─── AI prompt spec ──────────────────────────────────────────────────────────

export interface AiPrompt {
  context: string
  requirements?: string[]
  technicalSpecs?: string
  acceptanceCriteria: string[]
  dependencies?: string[]
}

// ─── Manual instruction spec ─────────────────────────────────────────────────

export interface ManualStep {
  stepNumber: number
  title: string
  description: string
  codeSnippet?: string
  warningMessage?: string
  successIndicator?: string
}

export interface ManualInstructions {
  overview: string
  steps: ManualStep[]
  externalLinks?: { title: string; url: string; description: string }[]
  estimatedTime?: string
  skillLevel?: SkillLevel
}

// ─── Task definition (static catalog) ────────────────────────────────────────

export interface TaskDefinition {
  id: string
  title: string
  categoryId: string
  executionType: TaskExecutionType
  priority?: TaskPriority
  tags?: string[]
  blockedBy?: string[]
  aiPrompt?: AiPrompt
  manualInstructions?: ManualInstructions
  autoCheckRules?: TaskAutoCheckRule[]
}

// ─── Task state (persisted per-project) ──────────────────────────────────────

export interface TaskState {
  id: string
  label: string
  status: TaskStatus
  source: TaskSource
  isFlagged: boolean
  lastUpdatedAt: string
  categoryId: string
  notes?: string
  actualTime?: number
  completedAt?: string
}

// ─── Custom user-created task ────────────────────────────────────────────────

export interface CustomTask {
  id: string
  title: string
  categoryId: string
  source: 'user'
  createdAt: string
  executionType: TaskExecutionType
  customPrompt?: string
  customInstructions?: string
}

// ─── Category definition ─────────────────────────────────────────────────────

export interface CategoryDefinition {
  id: string
  name: string
  description: string
  icon?: string
  collapsed: boolean
  order: number
  categoryPrompt?: {
    overview: string
    architecture: string
    fullImplementationPrompt: string
    estimatedTime?: string
  }
}

// ─── Full checklist storage shape ────────────────────────────────────────────

export interface ChecklistStorage {
  projectId: string
  projectName: string
  taskStates: Record<string, TaskState>
  customTasks: CustomTask[]
  expandedCategoryIds: string[]
  lastUpdated: string
  version: string
}

// ─── Computed helpers ────────────────────────────────────────────────────────

export interface CategoryProgress {
  categoryId: string
  total: number
  completed: number
  inProgress: number
  notStarted: number
  percentage: number
}
