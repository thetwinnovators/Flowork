// src/lib/scenario/events.ts
// Lightweight custom-event bus for scenario-to-UI notifications.
// Uses window.CustomEvent so components can react without prop drilling.

export const SCENARIO_STEP_EVENT    = 'flowerk:scenario-step'
export const SCENARIO_RESUME_EVENT  = 'flowerk:scenario-resume'
export const SCENARIO_DECLINE_EVENT = 'flowerk:scenario-decline'

export interface ScenarioStepEventDetail {
  stepType:      string
  label:         string
  detail:        string
  payload?:      string
  scenarioTitle: string
}

/** Dispatch from the scenario runner whenever a step completes. */
export function dispatchScenarioStep(detail: ScenarioStepEventDetail) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<ScenarioStepEventDetail>(SCENARIO_STEP_EVENT, { detail }))
}

/** Subscribe to scenario step events. Returns an unsubscribe function. */
export function onScenarioStep(
  handler: (detail: ScenarioStepEventDetail) => void
): () => void {
  const listener = (e: Event) => {
    handler((e as CustomEvent<ScenarioStepEventDetail>).detail)
  }
  window.addEventListener(SCENARIO_STEP_EVENT, listener)
  return () => window.removeEventListener(SCENARIO_STEP_EVENT, listener)
}

// ── Permission gate signals ────────────────────────────────────────────────────
// Fired by IntelligenceChatWidget when the user responds to a scenario-injected
// system_request card. The ScenarioRunner listens for these to resume or halt.

/** User clicked "Grant permission" — resume the paused scenario. */
export function dispatchScenarioResume() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(SCENARIO_RESUME_EVENT))
}

/** User clicked "Decline" — halt the paused scenario. */
export function dispatchScenarioDecline() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(SCENARIO_DECLINE_EVENT))
}
