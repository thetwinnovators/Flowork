'use client'

import { useState } from 'react'
import { use } from 'react'
import Link from 'next/link'
import {
  RiArrowLeftLine,
  RiArrowRightLine,
  RiUserLine,
  RiFlashlightLine,
  RiTaskLine,
  RiCheckboxCircleLine,
  RiTimeLine,
  RiAlertLine,
} from '@remixicon/react'

type StaffStatus = 'active' | 'waiting' | 'offline'
interface StaffMember {
  id: string; name: string; role: string; department: string; initials: string
  status: StaffStatus; projects: number; openTasks: number; pendingApprovals: number; workload: number
}
const DEMO_STAFF: StaffMember[] = [
  { id: 's1', name: 'Sofia Morales', role: 'Project Lead',        department: 'Operations',   initials: 'SM', status: 'active',  projects: 4, openTasks: 9,  pendingApprovals: 2, workload: 85 },
  { id: 's2', name: 'James Park',    role: 'Compliance Officer',  department: 'Legal',         initials: 'JP', status: 'active',  projects: 3, openTasks: 5,  pendingApprovals: 1, workload: 60 },
  { id: 's3', name: 'Dana Reed',     role: 'Operations Analyst',  department: 'Operations',   initials: 'DR', status: 'waiting', projects: 3, openTasks: 6,  pendingApprovals: 0, workload: 70 },
  { id: 's4', name: 'Marcus Chen',   role: 'Finance Manager',     department: 'Finance',       initials: 'MC', status: 'active',  projects: 2, openTasks: 3,  pendingApprovals: 4, workload: 45 },
  { id: 's5', name: 'Priya Singh',   role: 'Client Manager',      department: 'Sales',         initials: 'PS', status: 'active',  projects: 5, openTasks: 12, pendingApprovals: 0, workload: 95 },
  { id: 's6', name: 'Tom Bradley',   role: 'Field Supervisor',    department: 'Construction',  initials: 'TB', status: 'offline', projects: 1, openTasks: 2,  pendingApprovals: 0, workload: 20 },
]

type ProjectStatus = 'active' | 'at_risk' | 'overdue' | 'completed' | 'needs_approval'
type RiskLevel = 'low' | 'medium' | 'high'
type Priority = 'low' | 'medium' | 'high'
const DEMO_PROJECTS = [
  { id: 'p1', name: 'Office Tower Fit-Out',                client: 'Riverside Construction', status: 'active'         as ProjectStatus, dueDate: '2026-05-30', riskLevel: 'medium' as RiskLevel, team: ['Sofia Morales', 'James Park', 'Dana Reed'] },
  { id: 'p2', name: 'Q2 Lease Renewals',                   client: 'Maple Financial',         status: 'at_risk'        as ProjectStatus, dueDate: '2026-04-28', riskLevel: 'high'   as RiskLevel, team: ['James Park'] },
  { id: 'p3', name: 'Vendor Compliance Audit',             client: 'Summit Legal Group',      status: 'active'         as ProjectStatus, dueDate: '2026-05-15', riskLevel: 'low'    as RiskLevel, team: ['Dana Reed', 'Sofia Morales'] },
  { id: 'p4', name: 'New Client Onboarding — Acme Contractor', client: 'Acme Contractor',   status: 'active'         as ProjectStatus, dueDate: '2026-05-01', riskLevel: 'medium' as RiskLevel, team: ['Sofia Morales'] },
  { id: 'p5', name: 'Annual Insurance Renewal',            client: 'Bright Realty LLC',       status: 'overdue'        as ProjectStatus, dueDate: '2026-04-10', riskLevel: 'high'   as RiskLevel, team: ['James Park', 'Dana Reed'] },
  { id: 'p6', name: 'Employee Benefits Enrollment',        client: 'Maple Financial',         status: 'active'         as ProjectStatus, dueDate: '2026-06-01', riskLevel: 'low'    as RiskLevel, team: ['Dana Reed'] },
  { id: 'p7', name: 'Tax Document Collection',             client: 'Summit Legal Group',      status: 'completed'      as ProjectStatus, dueDate: '2026-03-31', riskLevel: 'low'    as RiskLevel, team: ['Sofia Morales', 'James Park'] },
  { id: 'p8', name: 'Subcontractor License Verification',  client: 'Riverside Construction',  status: 'needs_approval' as ProjectStatus, dueDate: '2026-05-10', riskLevel: 'low'    as RiskLevel, team: ['Dana Reed'] },
]

type TaskStatus = 'in_progress' | 'pending' | 'completed' | 'blocked'
const STAFF_TASKS: Record<string, { id: string; title: string; status: TaskStatus; dueDate: string; priority: Priority }[]> = {
  s1: [
    { id: 't1', title: 'Collect signed lease agreements',         status: 'in_progress', dueDate: '2026-04-30', priority: 'high' },
    { id: 't2', title: 'Schedule final walkthrough',              status: 'pending',     dueDate: '2026-05-20', priority: 'low' },
    { id: 't3', title: 'Review onboarding checklist for Acme',   status: 'pending',     dueDate: '2026-04-29', priority: 'medium' },
    { id: 't4', title: 'Send compliance report to Summit Legal',  status: 'completed',   dueDate: '2026-04-10', priority: 'high' },
  ],
  s2: [
    { id: 't1', title: 'Verify subcontractor insurance certificates', status: 'pending',   dueDate: '2026-05-05', priority: 'high' },
    { id: 't2', title: 'Upload compliance documents to portal',       status: 'blocked',   dueDate: '2026-04-28', priority: 'high' },
    { id: 't3', title: 'Review Q2 lease terms',                       status: 'in_progress', dueDate: '2026-04-26', priority: 'medium' },
  ],
  default: [
    { id: 't1', title: 'Review pending documents',  status: 'in_progress', dueDate: '2026-04-30', priority: 'medium' },
    { id: 't2', title: 'Send invoice reminder',     status: 'pending',     dueDate: '2026-05-01', priority: 'high' },
    { id: 't3', title: 'Update project status log', status: 'completed',   dueDate: '2026-04-15', priority: 'low' },
  ],
}

const APPROVAL_ITEMS: Record<string, { id: string; title: string; description: string }[]> = {
  s1: [
    { id: 'a1', title: 'Approve Q2 Lease Renewal submission', description: 'James Park submitted the Q2 lease renewal documents for Maple Financial. Review and approve to proceed.' },
    { id: 'a2', title: 'Confirm subcontractor license for Acme Contractor', description: 'Dana Reed completed the license verification. Your approval is needed to close out this task.' },
  ],
  s4: [
    { id: 'a1', title: 'Approve vendor invoice — Summit Legal Group', description: 'A new vendor invoice for $3,400 has been flagged for approval before payment is processed.' },
    { id: 'a2', title: 'Authorize benefits enrollment budget', description: 'Employee benefits enrollment requires budget authorization. Total estimated spend: $28,000.' },
    { id: 'a3', title: 'Confirm payment terms with Bright Realty LLC', description: 'Updated payment terms need a final sign-off before the next billing cycle.' },
  ],
  default: [
    { id: 'a1', title: 'Pending approval request', description: 'A team member submitted an item for your review. Check the project for context before approving.' },
  ],
}

const STATUS_CONFIG: Record<StaffStatus, { label: string; color: string; dot: string }> = {
  active:  { label: 'Active',  color: '#15803d', dot: '#22c55e' },
  waiting: { label: 'Waiting', color: '#b45309', dot: '#f59e0b' },
  offline: { label: 'Offline', color: '#6b7280', dot: '#9ca3af' },
}

const PROJECT_STATUS_CONFIG: Record<ProjectStatus, { label: string; color: string; bg: string }> = {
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

function workloadColor(w: number): string {
  if (w > 85) return '#dc2626'
  if (w >= 60) return '#b45309'
  return '#15803d'
}

function formatDate(iso: string) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

type TabKey = 'overview' | 'projects' | 'tasks' | 'approvals'
const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: 'overview',  label: 'Overview',  icon: <RiUserLine size={13} /> },
  { key: 'projects',  label: 'Projects',  icon: <RiFlashlightLine size={13} /> },
  { key: 'tasks',     label: 'Tasks',     icon: <RiTaskLine size={13} /> },
  { key: 'approvals', label: 'Approvals', icon: <RiCheckboxCircleLine size={13} /> },
]

export default function StaffDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const [activeTab, setActiveTab] = useState<TabKey>('overview')
  const [approvedIds, setApprovedIds] = useState<Set<string>>(new Set())
  const [declinedIds, setDeclinedIds] = useState<Set<string>>(new Set())

  const member = DEMO_STAFF.find(s => s.id === id) ?? DEMO_STAFF[0]
  const statusCfg = STATUS_CONFIG[member.status]
  const wColor = workloadColor(member.workload)

  const assignedProjects = DEMO_PROJECTS.filter(p => p.team.includes(member.name)).slice(0, 3)
  const tasks = STAFF_TASKS[id] ?? STAFF_TASKS.default
  const approvals = APPROVAL_ITEMS[id] ?? (member.pendingApprovals > 0 ? APPROVAL_ITEMS.default : [])

  return (
    <div className="min-h-screen page-gradient">
      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">

        {/* Back */}
        <Link
          href="/staff"
          className="inline-flex items-center gap-1.5 text-[13px] text-text-secondary hover:text-text-primary transition-colors mb-5 group"
        >
          <RiArrowLeftLine size={14} className="group-hover:-translate-x-0.5 transition-transform" />
          Back to Staff
        </Link>

        {/* Header */}
        <div className="mb-5 flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-accent/20 text-accent text-[16px] font-bold flex items-center justify-center flex-shrink-0">
            {member.initials}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-[22px] font-semibold text-text-primary tracking-tight">{member.name}</h1>
            <p className="text-[13px] text-text-secondary mt-0.5">{member.role} · {member.department}</p>
            <div className="flex items-center gap-1.5 mt-1">
              <div className="w-2 h-2 rounded-full" style={{ background: statusCfg.dot }} />
              <span className="text-[12px] font-medium" style={{ color: statusCfg.color }}>{statusCfg.label}</span>
            </div>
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

        {/* ── Overview ─────────────────────────────────────────────────── */}
        {activeTab === 'overview' && (
          <div className="space-y-5">
            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Assigned Projects', value: member.projects.toString(),          icon: <RiFlashlightLine size={13} className="text-accent" /> },
                { label: 'Open Tasks',         value: member.openTasks.toString(),         icon: <RiTaskLine size={13} className="text-[#b45309]" /> },
                { label: 'Pending Approvals',  value: member.pendingApprovals.toString(),  icon: <RiTimeLine size={13} className="text-[#0369a1]" /> },
                { label: 'Workload',           value: `${member.workload}%`,              icon: <RiAlertLine size={13} style={{ color: wColor }} /> },
              ].map(({ label, value, icon }) => (
                <div key={label} className="bg-white border border-border-subtle rounded-lg px-4 py-3 flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-[20px] font-bold text-text-primary tabular-nums leading-tight">{value}</p>
                    <p className="text-[11px] text-text-tertiary font-medium mt-0.5">{label}</p>
                  </div>
                  {icon}
                </div>
              ))}
            </div>

            {/* Workload bar */}
            <div className="bg-white border border-border-subtle rounded-lg px-5 py-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[13px] font-semibold text-text-primary">Current Workload</p>
                <p className="text-[13px] font-bold tabular-nums" style={{ color: wColor }}>{member.workload}%</p>
              </div>
              <div className="h-2.5 rounded-full bg-border-default overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${member.workload}%`, background: wColor }}
                />
              </div>
              <p className="text-[11px] text-text-tertiary mt-2">
                {member.workload >= 90 ? 'This person is overloaded and may need tasks redistributed.' :
                 member.workload >= 60 ? 'Workload is moderate. Monitor for new task assignments.' :
                 'Workload is healthy. This person has capacity for more work.'}
              </p>
            </div>
          </div>
        )}

        {/* ── Projects ─────────────────────────────────────────────────── */}
        {activeTab === 'projects' && (
          <div className="bg-surface rounded-xl border border-[#D9D4CE] shadow-sm overflow-hidden">
            {assignedProjects.length === 0 ? (
              <div className="py-12 text-center px-8">
                <p className="text-[14px] font-medium text-text-primary mb-1">No projects assigned</p>
                <p className="text-[12px] text-text-secondary">This person has not been assigned to any projects yet.</p>
              </div>
            ) : (
              assignedProjects.map((project, idx) => {
                const statusCfgP = PROJECT_STATUS_CONFIG[project.status]
                const riskColor  = RISK_COLORS[project.riskLevel]
                return (
                  <div
                    key={project.id}
                    className={[
                      'flex items-center gap-4 px-5 py-4 hover:bg-teal-50 transition-colors flex-wrap',
                      idx < assignedProjects.length - 1 ? 'border-b border-[#EBE6DF]' : '',
                    ].join(' ')}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-semibold text-text-primary truncate">{project.name}</p>
                      <p className="text-[12px] text-text-secondary">{project.client}</p>
                    </div>
                    <span
                      className="text-[10px] font-semibold px-2 py-0.5 rounded-md flex-shrink-0"
                      style={{ background: statusCfgP.bg, color: statusCfgP.color }}
                    >
                      {statusCfgP.label}
                    </span>
                    <p className="text-[12px] text-text-secondary flex-shrink-0 whitespace-nowrap">{formatDate(project.dueDate)}</p>
                    <div
                      className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ background: riskColor }}
                      title={`${project.riskLevel} risk`}
                    />
                    <Link
                      href={`/projects/${project.id}`}
                      className="flex-shrink-0 flex items-center gap-0.5 text-[12px] font-medium text-accent hover:text-accent-hover transition-colors"
                    >
                      View
                      <RiArrowRightLine size={11} />
                    </Link>
                  </div>
                )
              })
            )}
          </div>
        )}

        {/* ── Tasks ────────────────────────────────────────────────────── */}
        {activeTab === 'tasks' && (
          <div className="bg-surface rounded-xl border border-[#D9D4CE] shadow-sm overflow-hidden">
            <div className="hidden sm:grid grid-cols-[1fr_100px_80px_90px] gap-4 px-5 py-2.5 bg-surface-sunken border-b border-[#EBE6DF]">
              {['Task', 'Due Date', 'Priority', 'Status'].map(h => (
                <p key={h} className="text-[10px] font-semibold uppercase tracking-wider text-text-tertiary">{h}</p>
              ))}
            </div>
            {tasks.map((task, idx) => {
              const taskStatusCfg   = TASK_STATUS_CONFIG[task.status]
              const taskPriorityCfg = PRIORITY_CONFIG[task.priority]
              return (
                <div
                  key={task.id}
                  className={[
                    'flex sm:grid sm:grid-cols-[1fr_100px_80px_90px] gap-2 sm:gap-4 items-start sm:items-center px-5 py-3.5 hover:bg-teal-50 transition-colors flex-wrap',
                    idx < tasks.length - 1 ? 'border-b border-[#EBE6DF]' : '',
                  ].join(' ')}
                >
                  <p className="text-[13px] font-medium text-text-primary w-full sm:w-auto">{task.title}</p>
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

        {/* ── Approvals ────────────────────────────────────────────────── */}
        {activeTab === 'approvals' && (
          <div className="space-y-3">
            {approvals.length === 0 ? (
              <div className="bg-surface rounded-xl border border-[#D9D4CE] py-12 text-center px-8 shadow-sm">
                <div className="w-10 h-10 rounded-xl bg-[#dcfce7] flex items-center justify-center mx-auto mb-3">
                  <RiCheckboxCircleLine size={20} className="text-[#15803d]" />
                </div>
                <p className="text-[14px] font-medium text-text-primary mb-1">No pending approvals</p>
                <p className="text-[12px] text-text-secondary">Nothing needs approval from this person right now.</p>
              </div>
            ) : (
              approvals.map(item => {
                const isApproved = approvedIds.has(item.id)
                const isDeclined = declinedIds.has(item.id)
                return (
                  <div
                    key={item.id}
                    className={[
                      'bg-surface rounded-xl border shadow-sm px-5 py-4 transition-colors',
                      isApproved ? 'border-[#bbf7d0] bg-[#f0fdf4]' : isDeclined ? 'border-[#fecaca] bg-[#fef2f2]' : 'border-[#D9D4CE]',
                    ].join(' ')}
                  >
                    <p className="text-[14px] font-semibold text-text-primary mb-1">{item.title}</p>
                    <p className="text-[12px] text-text-secondary leading-relaxed mb-4">{item.description}</p>
                    {isApproved ? (
                      <p className="text-[12px] font-semibold text-[#15803d]">Approved</p>
                    ) : isDeclined ? (
                      <p className="text-[12px] font-semibold text-[#dc2626]">Declined</p>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setApprovedIds(prev => new Set([...prev, item.id]))}
                          className="px-4 py-2 rounded-lg bg-accent text-white text-[12px] font-semibold hover:opacity-90 transition-opacity"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeclinedIds(prev => new Set([...prev, item.id]))}
                          className="px-4 py-2 rounded-lg border border-border-default text-[12px] font-medium text-text-secondary hover:bg-surface-sunken transition-colors"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </div>
        )}

      </div>
    </div>
  )
}
