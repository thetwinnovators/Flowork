// src/components/scenario/ScenarioRunner.tsx
'use client'

import { useState, useRef, useEffect } from 'react'
import {
  RiFlashlightLine,
  RiCloseLine,
  RiArrowRightLine,
  RiArrowLeftLine,
  RiRefreshLine,
  RiUserLine,
  RiSave3Line,
  RiRadioButtonLine,
  RiGitBranchLine,
  RiRobot2Line,
  RiShieldCheckLine,
  RiTimeLine,
  RiAlertLine,
  RiCheckboxCircleLine,
} from '@remixicon/react'
import { SCENARIOS } from '@/lib/scenario/definitions'
import type { StepType, CompletedStep as CS, Scenario } from '@/lib/scenario/types'
import { dispatchScenarioStep, SCENARIO_RESUME_EVENT, SCENARIO_DECLINE_EVENT } from '@/lib/scenario/events'

// Step types that emit live in-app notifications
const NOTIFY_TYPES = new Set([
  'workflow_trigger', 'system_request', 'timeline_entry', 'complete',
])

// ── Step type config ──────────────────────────────────────────────────────────

const STEP_CONFIG: Record<StepType, {
  icon:    React.ReactNode
  color:   string
  bg:      string
  badge:   string
}> = {
  user_action:         { icon: <RiUserLine size={11} />,          color: 'text-blue-600',    bg: 'bg-blue-100',    badge: 'User Action'    },
  persist:             { icon: <RiSave3Line size={11} />,         color: 'text-indigo-600',  bg: 'bg-indigo-100',  badge: 'Persisted'      },
  event_emit:          { icon: <RiRadioButtonLine size={11} />,   color: 'text-amber-600',   bg: 'bg-amber-100',   badge: 'Event'          },
  workflow_trigger:    { icon: <RiFlashlightLine size={11} />,    color: 'text-orange-600',  bg: 'bg-orange-100',  badge: 'Workflow'        },
  automation_decision: { icon: <RiRobot2Line size={11} />,        color: 'text-violet-600',  bg: 'bg-violet-100',  badge: 'AI Decision'    },
  permission_check:    { icon: <RiShieldCheckLine size={11} />,   color: 'text-teal-600',    bg: 'bg-teal-100',    badge: 'Permission'     },
  graph_update:        { icon: <RiGitBranchLine size={11} />,     color: 'text-purple-600',  bg: 'bg-purple-100',  badge: 'Graph Update'   },
  timeline_entry:      { icon: <RiTimeLine size={11} />,          color: 'text-gray-500',    bg: 'bg-gray-100',    badge: 'Timeline'       },
  system_request:      { icon: <RiAlertLine size={11} />,         color: 'text-rose-600',    bg: 'bg-rose-100',    badge: 'System Request' },
  complete:            { icon: <RiCheckboxCircleLine size={11} />, color: 'text-emerald-600', bg: 'bg-emerald-100', badge: 'Complete'       },
  error:               { icon: <RiAlertLine size={11} />,         color: 'text-red-600',     bg: 'bg-red-100',     badge: 'Error'          },
}

// ── Progress dots ─────────────────────────────────────────────────────────────

function ProgressDots({ total, done }: { total: number; done: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={[
            'h-1 rounded-full transition-all duration-500',
            i < done
              ? 'bg-emerald-500 w-3'
              : i === done
              ? 'bg-emerald-300 w-2 animate-pulse'
              : 'bg-white/20 w-1.5',
          ].join(' ')}
        />
      ))}
    </div>
  )
}

// ── Main component ────────────────────────────────────────────────────────────

export function ScenarioRunner() {
  const [isOpen,        setIsOpen]        = useState(false)
  const [selectedId,    setSelectedId]    = useState<string | null>(null)
  const [view,          setView]          = useState<'select' | 'run'>('select')
  const [runStatus,     setRunStatus]     = useState<'idle' | 'running' | 'complete'>('idle')
  const [completedSteps, setCompletedSteps] = useState<CS[]>([])
  const [currentLabel,  setCurrentLabel]  = useState<string | null>(null)

  const timeouts       = useRef<ReturnType<typeof setTimeout>[]>([])
  const stepsEndRef    = useRef<HTMLDivElement>(null)
  // ── Execution engine refs (allow stable access from event handlers) ──────────
  const scenarioRef    = useRef<Scenario | null>(null)
  const currentStepRef = useRef(0)
  const waitingRef     = useRef(false)
  const [waitingApproval, setWaitingApproval] = useState(false)

  const selectedScenario: Scenario | null =
    SCENARIOS.find(s => s.id === selectedId) ?? null
  // Keep scenario ref in sync with selection
  scenarioRef.current = selectedScenario

  // Auto-scroll to latest step
  useEffect(() => {
    stepsEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [completedSteps])

  // Cleanup on unmount
  useEffect(() => () => { timeouts.current.forEach(clearTimeout) }, [])

  function clearTimeouts() {
    timeouts.current.forEach(clearTimeout)
    timeouts.current = []
  }

  function reset() {
    clearTimeouts()
    waitingRef.current = false
    setWaitingApproval(false)
    setRunStatus('idle')
    setCompletedSteps([])
    setCurrentLabel(null)
    setView('select')
    setSelectedId(null)
  }

  // ── Step execution engine ─────────────────────────────────────────────────
  // Schedules steps starting from `fromIndex` with an initial delay.
  // When a `system_request` step fires, scheduling stops — the runner pauses
  // until the user responds in the IntelligenceChatWidget (via resume/decline
  // custom events defined in lib/scenario/events.ts).
  // NOTE: All live state is accessed via refs so this function is safe to
  // call from event handlers that close over the initial render.
  function runFrom(fromIndex: number, initialDelay = 300) {
    const scenario = scenarioRef.current
    if (!scenario) return

    let delay = initialDelay
    for (let i = fromIndex; i < scenario.steps.length; i++) {
      const step    = scenario.steps[i]
      const isLast  = i === scenario.steps.length - 1
      const stepDelay = step.delayMs ?? 700
      // Capture loop vars for closures
      const capturedStep  = step
      const capturedIsLast = isLast
      const capturedIdx    = i

      const tLabel = setTimeout(() => {
        setCurrentLabel(capturedStep.label)
      }, delay)

      const tDone = setTimeout(() => {
        const done: CS = { ...capturedStep, completedAt: new Date().toISOString() }
        setCompletedSteps(prev => [...prev, done])

        // Emit live in-app notification for user-visible step types
        if (NOTIFY_TYPES.has(capturedStep.type)) {
          dispatchScenarioStep({
            stepType:      capturedStep.type,
            label:         capturedStep.label,
            detail:        capturedStep.detail,
            payload:       capturedStep.payload,
            scenarioTitle: scenarioRef.current!.title,
          })
        }

        // ── Permission gate: pause here, wait for user response ────────────
        if (capturedStep.type === 'system_request') {
          currentStepRef.current = capturedIdx + 1
          waitingRef.current = true
          setWaitingApproval(true)
          setCurrentLabel(null)
          return  // Don't continue — resume/decline handler picks up from here
        }

        // ── Permission gate: pause if step requires explicit user approval ──
        // Unlike system_request, this fires from a permission_check step that
        // Flowerk determined cannot auto-proceed. We surface it in the widget
        // the same way so the user can approve or decline inline.
        if (capturedStep.type === 'permission_check' && capturedStep.requiresPermission === true) {
          currentStepRef.current = capturedIdx + 1
          waitingRef.current = true
          setWaitingApproval(true)
          setCurrentLabel(null)
          dispatchScenarioStep({
            stepType:      'system_request',
            label:         capturedStep.label,
            detail:        capturedStep.detail,
            payload:       capturedStep.payload,
            scenarioTitle: scenarioRef.current!.title,
          })
          return
        }

        currentStepRef.current = capturedIdx + 1
        if (capturedIsLast) {
          setRunStatus('complete')
          setCurrentLabel(null)
        }
      }, delay + stepDelay)

      timeouts.current.push(tLabel, tDone)
      delay += stepDelay + 150

      // Don't schedule steps after a gate that requires user response
      if (step.type === 'system_request' || (step.type === 'permission_check' && step.requiresPermission === true)) break
    }
  }

  function handleRun() {
    if (!selectedScenario) return
    clearTimeouts()
    scenarioRef.current = selectedScenario
    currentStepRef.current = 0
    waitingRef.current = false
    setRunStatus('running')
    setCompletedSteps([])
    setCurrentLabel(null)
    setWaitingApproval(false)
    setView('run')
    runFrom(0)
  }

  // ── Resume / decline listeners (empty deps — uses refs + stable setters) ──
  useEffect(() => {
    function handleResume() {
      if (!waitingRef.current) return
      clearTimeouts()
      waitingRef.current = false
      setWaitingApproval(false)
      runFrom(currentStepRef.current, 300)
    }

    function handleDecline() {
      if (!waitingRef.current) return
      clearTimeouts()
      waitingRef.current = false
      setWaitingApproval(false)
      const declined: CS = {
        id:          `declined-${Date.now()}`,
        type:        'error',
        label:       'Scenario halted — permission declined',
        detail:      'The system request was declined. No further automation steps will run.',
        completedAt: new Date().toISOString(),
      }
      setCompletedSteps(prev => [...prev, declined])
      setRunStatus('complete')
      setCurrentLabel(null)
    }

    window.addEventListener(SCENARIO_RESUME_EVENT,  handleResume)
    window.addEventListener(SCENARIO_DECLINE_EVENT, handleDecline)
    return () => {
      window.removeEventListener(SCENARIO_RESUME_EVENT,  handleResume)
      window.removeEventListener(SCENARIO_DECLINE_EVENT, handleDecline)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const totalSteps = selectedScenario?.steps.length ?? 0

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <>
      <style>{`
        @keyframes scenario-slide-up {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div className="fixed bottom-6 left-[224px] z-50 flex flex-col items-start gap-3">

        {/* ── Panel (selector or runner) ───────────────────────────── */}
        {isOpen && (
          <div
            className="w-[440px] flex flex-col rounded-2xl overflow-hidden shadow-2xl border border-white/10"
            style={{
              animation: 'scenario-slide-up 200ms ease-out',
              background: '#0f1117',
              maxHeight: 'min(620px, calc(100vh - 96px))',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/8 flex-shrink-0"
              style={{ background: '#0a0c12' }}
            >
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-md bg-amber-500/20 flex items-center justify-center">
                  <RiFlashlightLine size={11} className="text-amber-400" />
                </div>
                <span className="text-[12px] font-semibold text-white/90 tracking-tight">
                  Scenario Simulator
                </span>
                {view === 'run' && selectedScenario && (
                  <span className="text-[11px] text-white/40 truncate max-w-[180px]">
                    · {selectedScenario.title.split('—')[0].trim()}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {view === 'run' && (
                  <button
                    onClick={reset}
                    className="flex items-center gap-1 text-[11px] text-white/40 hover:text-white/70 transition-colors"
                  >
                    <RiRefreshLine size={11} />
                    Reset
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-white/30 hover:text-white/70 transition-colors"
                >
                  <RiCloseLine size={15} />
                </button>
              </div>
            </div>

            {/* ── Selector view ─────────────────────────────────────── */}
            {view === 'select' && (
              <div className="flex flex-col flex-1 overflow-hidden">
                <div className="px-4 py-3 border-b border-white/8 flex-shrink-0">
                  <p className="text-[11px] text-white/40 leading-relaxed">
                    Choose a scenario to simulate — each runs a realistic chain of system events and shows exactly what Flowerk saves, triggers, and updates.
                  </p>
                </div>

                {/* Scenario list */}
                <div className="flex-1 overflow-y-auto py-2">
                  {SCENARIOS.map((scenario) => {
                    const isSelected = selectedId === scenario.id
                    return (
                      <button
                        key={scenario.id}
                        onClick={() => setSelectedId(scenario.id)}
                        className={[
                          'w-full text-left px-4 py-3 transition-all border-l-2 flex items-start gap-3',
                          isSelected
                            ? 'border-amber-400 bg-amber-400/5'
                            : 'border-transparent hover:border-white/10 hover:bg-white/3',
                        ].join(' ')}
                      >
                        <div className={[
                          'w-2 h-2 rounded-full flex-shrink-0 mt-1.5',
                          isSelected ? 'bg-amber-400' : 'bg-white/20',
                        ].join(' ')} />
                        <div className="flex-1 min-w-0">
                          <p className={[
                            'text-[12px] font-semibold leading-snug mb-0.5',
                            isSelected ? 'text-amber-300' : 'text-white/80',
                          ].join(' ')}>
                            {scenario.title}
                          </p>
                          <p className="text-[11px] text-white/40 leading-relaxed">
                            {scenario.description}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                            <span className="text-[10px] text-white/25 tabular-nums">
                              {scenario.steps.length} steps
                            </span>
                            {scenario.steps.some(s => s.type === 'persist') && (
                              <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-indigo-500/15 text-indigo-300 border border-indigo-500/20">
                                WRITES
                              </span>
                            )}
                            {scenario.steps.some(s => s.type === 'graph_update') && (
                              <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-purple-500/15 text-purple-300 border border-purple-500/20">
                                GRAPH
                              </span>
                            )}
                            {scenario.steps.some(s => s.type === 'system_request') && (
                              <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-rose-500/15 text-rose-300 border border-rose-500/20">
                                SYS REQUEST
                              </span>
                            )}
                            {scenario.steps.some(s => s.type === 'permission_check' && s.requiresPermission === true) && (
                              <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/20">
                                APPROVAL
                              </span>
                            )}
                            {scenario.steps.some(s => s.type === 'permission_check' && s.requiresPermission === false) && (
                              <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/20">
                                AUTO
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>

                {/* Selected scenario detail + run */}
                {selectedScenario && (
                  <div className="flex-shrink-0 border-t border-white/8 px-4 py-3"
                    style={{ background: '#0a0c12' }}
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-white/30 mb-1">
                      Expected outcome
                    </p>
                    <p className="text-[11px] text-white/60 leading-relaxed mb-3">
                      {selectedScenario.outcome}
                    </p>
                    <button
                      onClick={handleRun}
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-[13px] font-semibold text-white transition-all hover:brightness-110"
                      style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}
                    >
                      <RiFlashlightLine size={14} />
                      Run scenario
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* ── Runner view ───────────────────────────────────────── */}
            {view === 'run' && selectedScenario && (
              <div className="flex flex-col flex-1 overflow-hidden">
                {/* Progress bar */}
                <div className="px-4 py-2.5 border-b border-white/8 flex items-center justify-between flex-shrink-0">
                  <ProgressDots total={totalSteps} done={completedSteps.length} />
                  <span className="text-[10px] text-white/30 tabular-nums">
                    {completedSteps.length}/{totalSteps} steps
                  </span>
                </div>

                {/* Step feed */}
                <div className="flex-1 overflow-y-auto py-3 px-3 space-y-1.5">
                  {completedSteps.map((step) => {
                    const cfg = STEP_CONFIG[step.type]
                    return (
                      <div key={step.id}
                        className="rounded-xl border border-white/6 overflow-hidden"
                        style={{ background: '#161922', animation: 'scenario-slide-up 180ms ease-out' }}
                      >
                        {/* Step header */}
                        <div className="flex items-start gap-2.5 px-3 py-2.5">
                          <div className={`w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5 ${cfg.bg}`}>
                            <span className={cfg.color}>{cfg.icon}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                              <span className={`text-[9px] font-bold ${cfg.color} uppercase tracking-wide`}>
                                {cfg.badge}
                              </span>
                              {step.type === 'permission_check' && step.requiresPermission === false && (
                                <span className="text-[8px] px-1 py-0.5 rounded font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 uppercase tracking-wide">
                                  AUTO
                                </span>
                              )}
                            </div>
                            <p className="text-[12px] font-medium text-white/80 leading-snug">
                              {step.label}
                            </p>
                            <p className="text-[11px] text-white/45 leading-relaxed mt-0.5">
                              {step.detail}
                            </p>
                          </div>
                          <span className="text-[9px] text-white/20 tabular-nums flex-shrink-0 mt-0.5">
                            {new Date(step.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </span>
                        </div>

                        {/* Payload block */}
                        {step.payload && (
                          <div className="mx-3 mb-3 px-3 py-2 rounded-lg text-[10px] font-mono leading-relaxed break-all"
                            style={{ background: '#0a0c12', color: 'rgba(167,243,208,0.7)', borderTop: '1px solid rgba(255,255,255,0.04)' }}
                          >
                            {step.payload}
                          </div>
                        )}
                      </div>
                    )
                  })}

                  {/* "Waiting for approval" indicator — scenario paused at permission gate */}
                  {runStatus === 'running' && waitingApproval && (
                    <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-rose-400/20"
                      style={{ background: 'rgba(220,38,38,0.05)', animation: 'scenario-slide-up 180ms ease-out' }}
                    >
                      <div className="w-5 h-5 rounded-md bg-rose-400/15 flex items-center justify-center flex-shrink-0">
                        <RiAlertLine size={11} className="text-rose-400 animate-pulse" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-medium text-rose-300/90">Waiting for your approval →</p>
                        <p className="text-[10px] text-white/35 mt-0.5">Grant or Decline in the assistant panel to continue</p>
                      </div>
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping flex-shrink-0" />
                    </div>
                  )}

                  {/* "Running" indicator */}
                  {runStatus === 'running' && currentLabel && !waitingApproval && (
                    <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-amber-400/15"
                      style={{ background: 'rgba(245,158,11,0.05)', animation: 'scenario-slide-up 180ms ease-out' }}
                    >
                      <div className="w-5 h-5 rounded-md bg-amber-400/15 flex items-center justify-center flex-shrink-0">
                        <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                      </div>
                      <p className="text-[11px] text-amber-300/70">{currentLabel}</p>
                    </div>
                  )}

                  <div ref={stepsEndRef} />
                </div>

                {/* Outcome card */}
                {runStatus === 'complete' && (
                  <div className="flex-shrink-0 border-t border-white/8 px-4 py-4"
                    style={{ background: '#0a0c12' }}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center">
                        <RiCheckboxCircleLine size={12} className="text-emerald-400" />
                      </div>
                      <p className="text-[12px] font-semibold text-emerald-400">Scenario completed</p>
                    </div>
                    <p className="text-[11px] text-white/50 leading-relaxed mb-3">
                      {selectedScenario.outcome}
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => { setView('select'); setSelectedId(null); setCompletedSteps([]); setRunStatus('idle') }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium text-white/60 hover:text-white/90 hover:bg-white/5 transition-colors"
                      >
                        <RiArrowLeftLine size={11} />
                        Pick another
                      </button>
                      <button
                        onClick={() => { setCompletedSteps([]); setRunStatus('idle'); handleRun() }}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium text-amber-300/80 hover:text-amber-300 hover:bg-amber-400/5 transition-colors"
                      >
                        <RiRefreshLine size={11} />
                        Run again
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── Trigger pill ──────────────────────────────────────────── */}
        <button
          onClick={() => setIsOpen(prev => !prev)}
          className="flex items-center gap-2 px-3.5 py-2 rounded-full text-white shadow-lg hover:brightness-110 transition-all"
          style={{ background: '#1a1508', border: '1px solid rgba(245,158,11,0.25)' }}
        >
          <RiFlashlightLine size={13} className="text-amber-400" />
          <span className="text-[12px] font-semibold text-white/80">Scenarios</span>
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none bg-amber-500/20 text-amber-300 tabular-nums">
            {SCENARIOS.length}
          </span>
          {runStatus === 'running' && !waitingApproval && (
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
          )}
          {runStatus === 'running' && waitingApproval && (
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />
          )}
          {runStatus === 'complete' && (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          )}
          <RiArrowRightLine
            size={11}
            className={`text-white/30 transition-transform ${isOpen ? 'rotate-90' : ''}`}
          />
        </button>

      </div>
    </>
  )
}
