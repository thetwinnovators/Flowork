// src/lib/scenario/types.ts

export type StepType =
  | 'user_action'
  | 'persist'
  | 'event_emit'
  | 'workflow_trigger'
  | 'automation_decision'
  | 'permission_check'
  | 'graph_update'
  | 'timeline_entry'
  | 'system_request'
  | 'complete'
  | 'error'

export interface ScenarioStep {
  id:                 string
  type:               StepType
  label:              string    // short label shown in the step row
  detail:             string    // plain-English explanation of what happened
  payload?:           string    // optional "code-like" detail (data written, event payload, etc.)
  delayMs?:           number    // time before this step appears (ms); default 700
  // For permission_check steps only:
  //   true  → automation PAUSES and surfaces a system request for the user to approve
  //   false → automation continues automatically (low-risk, pre-approved scope)
  requiresPermission?: boolean
}

export interface Scenario {
  id:          string
  title:       string   // business-readable, shown in dropdown
  description: string   // one sentence: what situation this simulates
  outcome:     string   // expected end state in plain English
  steps:       ScenarioStep[]
}

export type RunStatus = 'idle' | 'running' | 'complete'

export interface CompletedStep extends ScenarioStep {
  completedAt: string
}

export interface ScenarioRun {
  scenarioId:     string
  scenarioTitle:  string
  status:         RunStatus
  startedAt:      string
  completedAt?:   string
  steps:          CompletedStep[]
}
