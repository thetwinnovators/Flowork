'use client'

import { useState } from 'react'
import Link from 'next/link'
import { use } from 'react'
import {
  RiArrowLeftLine,
  RiCheckboxCircleLine,
  RiTimeLine,
  RiAlertLine,
  RiUserLine,
  RiFlashlightLine,
  RiTaskLine,
  RiHistoryLine,
  RiArrowRightLine,
} from '@remixicon/react'

// ── Shared demo data ───────────────────────────────────────────────────────────

type ProjectStatus = 'active' | 'at_risk' | 'overdue' | 'completed' | 'needs_approval'
type RiskLevel = 'low' | 'medium' | 'high'
type Priority = 'low' | 'medium' | 'high'

interface Project {
  id: string
  name: string
  client: string
  status: ProjectStatus
  priority: Priority
  dueDate: string
  progress: number
  workflowCount: number
  openTasks: number
  riskLevel: RiskLevel
  team: string[]
}

const DEMO_PROJECTS: Project[] = [
  { id: 'p1', name: 'Office Tower Fit-Out', client: 'Riverside Construction', status: 'active', priority: 'high', dueDate: '2026-05-30', progress: 62, workflowCount: 3, openTasks: 7, riskLevel: 'medium', team: ['Sofia Morales', 'James Park', 'Dana Reed'] },
  { id: 'p2', name: 'Q2 Lease Renewals', client: 'Maple Financial', status: 'at_risk', priority: 'high', dueDate: '2026-04-28', progress: 41, workflowCount: 2, openTasks: 4, riskLevel: 'high', team: ['James Park'] },
  { id: 'p3', name: 'Vendor Compliance Audit', client: 'Summit Legal Group', status: 'active', priority: 'medium', dueDate: '2026-05-15', progress: 78, workflowCount: 4, openTasks: 2, riskLevel: 'low', team: ['Dana Reed', 'Sofia Morales'] },
  { id: 'p4', name: 'New Client Onboarding — Acme Contractor', client: 'Acme Contractor', status: 'active', priority: 'medium', dueDate: '2026-05-01', progress: 25, workflowCount: 1, openTasks: 9, riskLevel: 'medium', team: ['Sofia Morales'] },
  { id: 'p5', name: 'Annual Insurance Renewal', client: 'Bright Realty LLC', status: 'overdue', priority: 'high', dueDate: '2026-04-10', progress: 55, workflowCount: 2, openTasks: 3, riskLevel: 'high', team: ['James Park', 'Dana Reed'] },
  { id: 'p6', name: 'Employee Benefits Enrollment', client: 'Maple Financial', status: 'active', priority: 'low', dueDate: '2026-06-01', progress: 10, workflowCount: 1, openTasks: 6, riskLevel: 'low', team: ['Dana Reed'] },
  { id: 'p7', name: 'Tax Document Collection', client: 'Summit Legal Group', status: 'completed', priority: 'high', dueDate: '2026-03-31', progress: 100, workflowCount: 3, openTasks: 0, riskLevel: 'low', team: ['Sofia Morales', 'James Park'] },
  { id: 'p8', name: 'Subcontractor License Verification', client: 'Riverside Construction', status: 'needs_approval', priority: 'medium', dueDate: '2026-05-10', progress: 85, workflowCount: 2, openTasks: 1, riskLevel: 'low', team: ['Dana Reed'] },
]

// ── Team data ──────────────────────────────────────────────────────────────────

const TEAM = [
  { name: 'Sofia Morales', role: 'Project Lead',         tasks: 4, status: 'active',  initials: 'SM' },
  { name: 'James Park',    role: 'Compliance Officer',   tasks: 2, status: 'active',  initials: 'JP' },
  { name: 'Dana Reed',     role: 'Operations',           tasks: 3, status: 'waiting', initials: 'DR' },
]

// ── Task data ──────────────────────────────────────────────────────────────────

type TaskStatus = 'in_progress' | 'pending' | 'completed' | 'blocked'

interface Task {
  id: string
  title: string
  status: TaskStatus
  assignee: string
  dueDate: string
  priority: Priority
}

const TASKS: Task[] = [
  { id: 't1', title: 'Collect signed lease agreements',            status: 'in_progress', assignee: 'Sofia Morales', dueDate: '2026-04-30', priority: 'high' },
  { id: 't2', title: 'Verify subcontractor insurance certificates', status: 'pending',     assignee: 'James Park',    dueDate: '2026-05-05', priority: 'high' },
  { id: 't3', title: 'Send invoice reminder to client',            status: 'completed',   assignee: 'Dana Reed',     dueDate: '2026-04-15', priority: 'medium' },
  { id: 't4', title: 'Schedule final walkthrough',                 status: 'pending',     assignee: 'Sofia Morales', dueDate: '2026-05-20', priority: 'low' },
  { id: 't5', title: 'Upload compliance documents to portal',      status: 'blocked',     assignee: 'James Park',    dueDate: '2026-04-28', priority: 'high' },
]

// ── Helpers ────────────────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<ProjectStatus, { label: string; color: string; bg: string }> = {
  active:          { label: 'Active',          color: '#15803d', bg: '#dcfce7' },
  at_risk:         { label: 'At Risk',         color: '#b45309', bg: '#fef3c7' },
  overdue:         { label: 'Overdue',         color: '#dc2626', bg: '#fee2e2' },
  completed:       { label: 'Completed',       color: '#6b7280', bg: '#f3f4f6' },
  needs_approval:  { label: 'Needs Approval',  color: '#0369a1', bg: '#dbeafe' },
}

const TASK_STATUS_CONFIG: Record<TaskStatus, { label: string; color: string; bg: string }> = {
  in_progress: { label: 'In Progress', color: '#0369a1', bg: '#dbeafe' },
  pending:     { label: 'Pending',     color: '#b45309', bg: '#fef3c7' },
  completed:   { label: 'Completed',   color: '#15803d', bg: '#dcfce7' },
  blocked:     { label: 'Blocked',     color: '#dc2626', bg: '#fee2e2' },
}

const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; bg: string }> = {
  high:   { label: 'High',   color: '#dc2626', bg: '#fee2e2' },
  medium: { label: 'Medium', color: '#b45309', bg: '#fef3c7' },
  low:    { label: 'Low',    color: '#6b7280', bg: '#f3f4f6' },
}

const RISK_COLORS: Record<RiskLevel, string> = {
  low:    '#15803d',
  medium: '#b45309',
  high:   '#dc2626',
}

function formatDate(iso: string) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
}

// ── Tabs ───────────────────────────────────────────────────────────────────────

type TabKey = 'overview' | 'team' | 'tasks' | 'activity'

const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: 'overview', label: 'Overview',  icon: <RiFlashlightLine size={13} /> },
  { key: 'team',     label: 'Team',      icon: <RiUserLine size={13} /> },
  { key: 'tasks',    label: 'Tasks',     icon: <RiTaskLine size={13} /> },
  { key: 'activity', label: 'Activity',  icon: <RiHistoryLine size={13} /> },
]

// ── Activity entries ───────────────────────────────────────────────────────────

const ACTIVITY = [
  { id: 'a1', title: 'Invoice reminder sent',      description: 'Flowerk automatically sent a payment reminder to Riverside Construction.', time: '2 hours ago',  color: '#15803d', bg: '#dcfce7', icon: <RiCheckboxCircleLine size={12} /> },
  { id: 'a2', title: 'Task marked complete',        description: 'Dana Reed completed "Send invoice reminder to client."',                    time: '1 day ago',   color: '#0369a1', bg: '#dbeafe', icon: <RiCheckboxCircleLine size={12} /> },
  { id: 'a3', title: 'Compliance document uploaded', description: 'James Park uploaded the certificate of insurance to the project portal.',  time: '2 days ago',  color: '#b45309', bg: '#fef3c7', icon: <RiTimeLine size={12} /> },
  { id: 'a4', title: 'Task blocked — action needed', description: '"Upload compliance documents to portal" is blocked. Review required.',     time: '3 days ago',  color: '#dc2626', bg: '#fee2e2', icon: <RiAlertLine size={12} /> },
]

// ── Page ───────────────────────────────────────────────────────────────────────

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [activeTab, setActiveTab] = useState<TabKey>('overview')

  const project = DEMO_PROJECTS.find(p => p.id === id) ?? DEMO_PROJECTS[0]
  const statusCfg = STATUS_CONFIG[project.status]
  const riskColor = RISK_COLORS[project.riskLevel]

  const FAKE_WORKFLOWS = [
    { name: 'Invoice Reminder Sequence',    lastRun: '2 hours ago', status: 'active'  as const },
    { name: 'Document Collection Flow',     lastRun: '1 day ago',   status: 'active'  as const },
    { name: 'Compliance Checklist Review',  lastRun: '5 days ago',  status: 'paused'  as const },
  ].slice(0, project.workflowCount)

  return (
    <div className="min-h-screen page-gradient">
      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">

        {/* Back link */}
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-[13px] text-text-secondary hover:text-text-primary transition-colors mb-5 group"
        >
          <RiArrowLeftLine size={14} className="group-hover:-translate-x-0.5 transition-transform" />
          Back to Projects
        </Link>

        {/* Header */}
        <div className="mb-5">
          <div className="flex items-start gap-3 flex-wrap">
            <div className="flex-1 min-w-0">
              <h1 className="text-[22px] font-semibold text-text-primary tracking-tight leading-snug">{project.name}</h1>
              <p className="text-[13px] text-text-secondary mt-0.5">{project.client}</p>
            </div>
            <span
              className="flex-shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-md mt-1"
              style={{ background: statusCfg.bg, color: statusCfg.color }}
            >
              {statusCfg.label}
            </span>
          </div>
        </div>

        {/* Tab bar */}
        <div className="flex items-center gap-1 mb-6 border-b border-border-subtle">
          {TABS.map(({ key, label, icon }) => {
            const isActive = activeTab === key
            return (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={[
                  'inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium border-b-2 -mb-px transition-colors',
                  isActive
                    ? 'border-accent text-accent'
                    : 'border-transparent text-text-secondary hover:text-text-primary',
                ].join(' ')}
              >
                {icon}
                {label}
              </button>
            )
          })}
        </div>

        {/* ── Overview Tab ─────────────────────────────────────────────── */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats row */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {[
                { label: 'Progress',    value: `${project.progress}%` },
                { label: 'Open Tasks',  value: project.openTasks.toString() },
                { label: 'Workflows',   value: project.workflowCount.toString() },
                { label: 'Due Date',    value: formatDate(project.dueDate) },
                { label: 'Risk Level',  value: project.riskLevel.charAt(0).toUpperCase() + project.riskLevel.slice(1) },
              ].map(({ label, value }) => (
                <div key={label} className="bg-white border border-border-subtle rounded-lg px-4 py-3">
                  <p className="text-[11px] text-text-tertiary font-medium uppercase tracking-wide">{label}</p>
                  <p className="text-[16px] font-bold text-text-primary mt-1 tabular-nums">{value}</p>
                  {label === 'Risk Level' && (
                    <div className="w-2 h-2 rounded-full mt-1" style={{ background: riskColor }} />
                  )}
                  {label === 'Progress' && (
                    <div className="mt-1.5 h-1.5 rounded-full bg-border-default overflow-hidden">
                      <div className="h-full rounded-full bg-accent" style={{ width: `${project.progress}%` }} />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Linked Workflows */}
            <div>
              <h2 className="text-[14px] font-semibold text-text-primary mb-3">Linked Workflows</h2>
              <div className="bg-surface rounded-xl border border-[#D9D4CE] shadow-sm overflow-hidden">
                {FAKE_WORKFLOWS.map((wf, idx) => (
                  <div
                    key={wf.name}
                    className={[
                      'flex items-center gap-4 px-5 py-3.5 hover:bg-teal-50 transition-colors',
                      idx < FAKE_WORKFLOWS.length - 1 ? 'border-b border-[#EBE6DF]' : '',
                    ].join(' ')}
                  >
                    <div className="w-7 h-7 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                      <RiFlashlightLine size={13} className="text-accent" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-text-primary truncate">{wf.name}</p>
                      <p className="text-[11px] text-text-tertiary">Last run: {wf.lastRun}</p>
                    </div>
                    <span
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-md flex-shrink-0"
                      style={wf.status === 'active'
                        ? { background: '#dcfce7', color: '#15803d' }
                        : { background: '#f3f4f6', color: '#6b7280' }
                      }
                    >
                      {wf.status === 'active' ? 'Active' : 'Paused'}
                    </span>
                    <RiArrowRightLine size={13} className="text-text-tertiary flex-shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Team Tab ─────────────────────────────────────────────────── */}
        {activeTab === 'team' && (
          <div className="bg-surface rounded-xl border border-[#D9D4CE] shadow-sm overflow-hidden">
            {TEAM.filter(m => project.team.includes(m.name)).map((member, idx, arr) => (
              <div
                key={member.name}
                className={[
                  'flex items-center gap-4 px-5 py-4 hover:bg-teal-50 transition-colors',
                  idx < arr.length - 1 ? 'border-b border-[#EBE6DF]' : '',
                ].join(' ')}
              >
                <div className="w-8 h-8 rounded-full bg-accent/20 text-accent text-[12px] font-bold flex items-center justify-center flex-shrink-0">
                  {member.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-text-primary">{member.name}</p>
                  <p className="text-[12px] text-text-secondary">{member.role}</p>
                </div>
                <p className="text-[12px] text-text-tertiary flex-shrink-0">{member.tasks} tasks</p>
                <span
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-md flex-shrink-0"
                  style={member.status === 'active'
                    ? { background: '#dcfce7', color: '#15803d' }
                    : { background: '#fef3c7', color: '#b45309' }
                  }
                >
                  {member.status === 'active' ? 'Active' : 'Waiting'}
                </span>
                <Link
                  href={`/staff/${member.initials.toLowerCase()}`}
                  className="text-[12px] font-medium text-accent hover:text-accent-hover transition-colors flex-shrink-0 flex items-center gap-0.5"
                >
                  View profile
                  <RiArrowRightLine size={11} />
                </Link>
              </div>
            ))}
          </div>
        )}

        {/* ── Tasks Tab ────────────────────────────────────────────────── */}
        {activeTab === 'tasks' && (
          <div className="bg-surface rounded-xl border border-[#D9D4CE] shadow-sm overflow-hidden">
            {/* Table header */}
            <div className="hidden sm:grid grid-cols-[1fr_140px_100px_80px_90px] gap-4 px-5 py-2.5 bg-surface-sunken border-b border-[#EBE6DF]">
              {['Task', 'Assignee', 'Due Date', 'Priority', 'Status'].map(h => (
                <p key={h} className="text-[10px] font-semibold uppercase tracking-wider text-text-tertiary">{h}</p>
              ))}
            </div>
            {TASKS.map((task, idx) => {
              const taskStatusCfg   = TASK_STATUS_CONFIG[task.status]
              const taskPriorityCfg = PRIORITY_CONFIG[task.priority]
              return (
                <div
                  key={task.id}
                  className={[
                    'flex sm:grid sm:grid-cols-[1fr_140px_100px_80px_90px] gap-2 sm:gap-4 items-start sm:items-center px-5 py-3.5 hover:bg-teal-50 transition-colors flex-wrap',
                    idx < TASKS.length - 1 ? 'border-b border-[#EBE6DF]' : '',
                  ].join(' ')}
                >
                  <p className="text-[13px] font-medium text-text-primary w-full sm:w-auto">{task.title}</p>
                  <p className="text-[12px] text-text-secondary">{task.assignee}</p>
                  <p className="text-[12px] text-text-secondary whitespace-nowrap">{formatDate(task.dueDate)}</p>
                  <span
                    className="text-[10px] font-semibold px-1.5 py-0.5 rounded"
                    style={{ background: taskPriorityCfg.bg, color: taskPriorityCfg.color }}
                  >
                    {taskPriorityCfg.label}
                  </span>
                  <span
                    className="text-[10px] font-semibold px-1.5 py-0.5 rounded"
                    style={{ background: taskStatusCfg.bg, color: taskStatusCfg.color }}
                  >
                    {taskStatusCfg.label}
                  </span>
                </div>
              )
            })}
          </div>
        )}

        {/* ── Activity Tab ─────────────────────────────────────────────── */}
        {activeTab === 'activity' && (
          <div className="space-y-0">
            {ACTIVITY.map((entry, idx) => (
              <div key={entry.id} className="flex gap-4">
                {/* Timeline spine */}
                <div className="flex flex-col items-center flex-shrink-0">
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 z-10"
                    style={{ background: entry.bg, color: entry.color }}
                  >
                    {entry.icon}
                  </div>
                  {idx < ACTIVITY.length - 1 && (
                    <div className="w-px flex-1 bg-border-subtle mt-1 mb-1 min-h-[24px]" />
                  )}
                </div>
                {/* Content */}
                <div className="pb-6 flex-1 min-w-0">
                  <div className="bg-surface rounded-xl border border-[#D9D4CE] shadow-sm px-4 py-3">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <p className="text-[13px] font-semibold text-text-primary">{entry.title}</p>
                      <p className="text-[11px] text-text-tertiary flex-shrink-0 whitespace-nowrap">{entry.time}</p>
                    </div>
                    <p className="text-[12px] text-text-secondary mt-1 leading-relaxed">{entry.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  )
}
