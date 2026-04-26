'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import {
  RiAddLine,
  RiSearchLine,
  RiArrowRightLine,
  RiAlertLine,
  RiCheckboxCircleLine,
  RiTimeLine,
  RiFlashlightLine,
  RiFileList3Line,
} from '@remixicon/react'

// ── Client ID map ──────────────────────────────────────────────────────────────

const CLIENT_ID_MAP: Record<string, string> = {
  'Riverside Construction': 'c2',
  'Maple Financial':        'c1',
  'Summit Legal Group':     'c3',
  'Acme Contractor':        'c5',
  'Bright Realty LLC':      'c4',
}

// ── Demo data ──────────────────────────────────────────────────────────────────

type ProjectStatus = 'active' | 'at_risk' | 'overdue' | 'completed' | 'needs_approval'
type RiskLevel     = 'low' | 'medium' | 'high'
type Priority      = 'low' | 'medium' | 'high'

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
  { id: 'p1', name: 'Office Tower Fit-Out',                     client: 'Riverside Construction', status: 'active',         priority: 'high',   dueDate: '2026-05-30', progress: 62,  workflowCount: 3, openTasks: 7, riskLevel: 'medium', team: ['Sofia Morales', 'James Park', 'Dana Reed'] },
  { id: 'p2', name: 'Q2 Lease Renewals',                        client: 'Maple Financial',        status: 'at_risk',        priority: 'high',   dueDate: '2026-04-28', progress: 41,  workflowCount: 2, openTasks: 4, riskLevel: 'high',   team: ['James Park'] },
  { id: 'p3', name: 'Vendor Compliance Audit',                  client: 'Summit Legal Group',     status: 'active',         priority: 'medium', dueDate: '2026-05-15', progress: 78,  workflowCount: 4, openTasks: 2, riskLevel: 'low',    team: ['Dana Reed', 'Sofia Morales'] },
  { id: 'p4', name: 'New Client Onboarding — Acme Contractor',  client: 'Acme Contractor',        status: 'active',         priority: 'medium', dueDate: '2026-05-01', progress: 25,  workflowCount: 1, openTasks: 9, riskLevel: 'medium', team: ['Sofia Morales'] },
  { id: 'p5', name: 'Annual Insurance Renewal',                  client: 'Bright Realty LLC',      status: 'overdue',        priority: 'high',   dueDate: '2026-04-10', progress: 55,  workflowCount: 2, openTasks: 3, riskLevel: 'high',   team: ['James Park', 'Dana Reed'] },
  { id: 'p6', name: 'Employee Benefits Enrollment',              client: 'Maple Financial',        status: 'active',         priority: 'low',    dueDate: '2026-06-01', progress: 10,  workflowCount: 1, openTasks: 6, riskLevel: 'low',    team: ['Dana Reed'] },
  { id: 'p7', name: 'Tax Document Collection',                   client: 'Summit Legal Group',     status: 'completed',      priority: 'high',   dueDate: '2026-03-31', progress: 100, workflowCount: 3, openTasks: 0, riskLevel: 'low',    team: ['Sofia Morales', 'James Park'] },
  { id: 'p8', name: 'Subcontractor License Verification',        client: 'Riverside Construction', status: 'needs_approval', priority: 'medium', dueDate: '2026-05-10', progress: 85,  workflowCount: 2, openTasks: 1, riskLevel: 'low',    team: ['Dana Reed'] },
]

// ── Helpers ────────────────────────────────────────────────────────────────────

type FilterKey = 'all' | ProjectStatus

const STATUS_CONFIG: Record<ProjectStatus, { label: string; color: string; bg: string }> = {
  active:          { label: 'Active',          color: '#15803d', bg: '#dcfce7' },
  at_risk:         { label: 'At Risk',         color: '#b45309', bg: '#fef3c7' },
  overdue:         { label: 'Overdue',         color: '#dc2626', bg: '#fee2e2' },
  completed:       { label: 'Completed',       color: '#6b7280', bg: '#f3f4f6' },
  needs_approval:  { label: 'Needs Approval',  color: '#0369a1', bg: '#dbeafe' },
}

const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; bg: string }> = {
  high:   { label: 'High',   color: '#dc2626', bg: '#fee2e2' },
  medium: { label: 'Medium', color: '#b45309', bg: '#fef3c7' },
  low:    { label: 'Low',    color: '#6b7280', bg: '#f3f4f6' },
}

function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
}

function formatDate(iso: string) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// ── Component ──────────────────────────────────────────────────────────────────

export default function ProjectsPage() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all')
  const [searchQuery, setSearchQuery]   = useState('')

  const stats = useMemo(() => ({
    total:   DEMO_PROJECTS.length,
    active:  DEMO_PROJECTS.filter(p => p.status === 'active').length,
    at_risk: DEMO_PROJECTS.filter(p => p.status === 'at_risk' || p.riskLevel === 'high').length,
    overdue: DEMO_PROJECTS.filter(p => p.status === 'overdue').length,
  }), [])

  const visible = useMemo(() => {
    let list = DEMO_PROJECTS
    if (activeFilter !== 'all') {
      list = list.filter(p => p.status === activeFilter)
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.client.toLowerCase().includes(q)
      )
    }
    return list
  }, [activeFilter, searchQuery])

  const FILTER_TABS: { key: FilterKey; label: string }[] = [
    { key: 'all',            label: 'All' },
    { key: 'active',         label: 'Active' },
    { key: 'at_risk',        label: 'At Risk' },
    { key: 'overdue',        label: 'Overdue' },
    { key: 'needs_approval', label: 'Needs Approval' },
    { key: 'completed',      label: 'Completed' },
  ]

  return (
    <div className="min-h-screen page-gradient">
      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">

        {/* Header */}
        <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-[22px] font-semibold text-text-primary tracking-tight">Projects</h1>
            <p className="text-[13px] text-text-secondary mt-1">Track active work, team assignments, deadlines, and workflow health.</p>
          </div>
          <button type="button" className="btn-primary flex-shrink-0">
            <RiAddLine size={14} />
            New Project
          </button>
        </div>

        {/* Stat tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Total',   value: stats.total,   icon: <RiFileList3Line  size={14} className="text-text-tertiary" /> },
            { label: 'Active',  value: stats.active,  icon: <RiFlashlightLine size={14} className="text-[#15803d]" /> },
            { label: 'At Risk', value: stats.at_risk, icon: <RiAlertLine      size={14} className="text-[#b45309]" /> },
            { label: 'Overdue', value: stats.overdue, icon: <RiTimeLine       size={14} className="text-[#dc2626]" /> },
          ].map(({ label, value, icon }) => (
            <div key={label} className="bg-white border border-border-subtle rounded-lg px-4 py-3 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-[22px] font-bold text-text-primary tabular-nums leading-tight">{value}</p>
                <p className="text-[11px] text-text-tertiary font-medium mt-0.5">{label}</p>
              </div>
              {icon}
            </div>
          ))}
        </div>

        {/* Filters + search */}
        <div className="mb-4 flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div className="flex items-center gap-1 flex-wrap">
            {FILTER_TABS.map(({ key, label }) => {
              const isActive = activeFilter === key
              return (
                <button
                  key={key}
                  onClick={() => setActiveFilter(key)}
                  className={[
                    'px-3 py-1 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap',
                    isActive
                      ? 'bg-accent/10 text-accent'
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface-sunken',
                  ].join(' ')}
                >
                  {label}
                </button>
              )
            })}
          </div>
          <div className="relative sm:ml-auto w-full sm:w-64">
            <RiSearchLine size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none" />
            <input
              type="text"
              placeholder="Search projects…"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full h-9 pl-9 pr-4 text-[13px] bg-surface border border-border-default rounded-lg text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-shadow"
            />
          </div>
        </div>

        {/* Projects table */}
        <div className="bg-surface rounded-xl border border-[#D9D4CE] shadow-sm overflow-hidden">
          {/* Table header */}
          <div className="hidden lg:grid grid-cols-[1fr_110px_85px_120px_95px_100px_80px_56px] gap-3 px-5 py-2.5 border-b border-[#EBE6DF] bg-surface-sunken">
            {['Project', 'Status', 'Priority', 'Progress', 'Due Date', 'Team', 'Flows / Tasks', ''].map(h => (
              <p key={h} className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wide">{h}</p>
            ))}
          </div>

          {visible.length === 0 ? (
            <div className="py-16 text-center px-8">
              <div className="w-10 h-10 rounded-xl bg-surface-sunken flex items-center justify-center mx-auto mb-3">
                <RiFileList3Line size={20} className="text-text-tertiary" />
              </div>
              <p className="text-[14px] font-medium text-text-primary mb-1">No projects found</p>
              <p className="text-[12px] text-text-secondary">Try a different filter or search term.</p>
            </div>
          ) : (
            visible.map((project, idx) => {
              const statusCfg   = STATUS_CONFIG[project.status]
              const priorityCfg = PRIORITY_CONFIG[project.priority]
              const isLast      = idx === visible.length - 1
              const avatarsToShow = project.team.slice(0, 3)

              return (
                <div
                  key={project.id}
                  className={[
                    'flex flex-col lg:grid lg:grid-cols-[1fr_110px_85px_120px_95px_100px_80px_56px] lg:items-center gap-3 px-5 py-3.5 hover:bg-teal-50 transition-colors',
                    !isLast ? 'border-b border-[#EBE6DF]' : '',
                  ].join(' ')}
                >
                  {/* Project name + client */}
                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-text-primary truncate leading-snug">{project.name}</p>
                    <Link
                      href={`/clients/${CLIENT_ID_MAP[project.client] ?? '#'}`}
                      className="text-[12px] text-accent hover:underline truncate block mt-0.5"
                    >
                      {project.client}
                    </Link>
                  </div>

                  {/* Status */}
                  <span
                    className="inline-flex w-fit text-[10px] font-semibold px-2 py-0.5 rounded-md"
                    style={{ background: statusCfg.bg, color: statusCfg.color }}
                  >
                    {statusCfg.label}
                  </span>

                  {/* Priority */}
                  <span
                    className="inline-flex w-fit text-[10px] font-semibold px-2 py-0.5 rounded-md"
                    style={{ background: priorityCfg.bg, color: priorityCfg.color }}
                  >
                    {priorityCfg.label}
                  </span>

                  {/* Progress */}
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-border-default overflow-hidden">
                        <div
                          className="h-full rounded-full bg-accent transition-all"
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>
                      <span className="text-[11px] text-text-tertiary tabular-nums flex-shrink-0">{project.progress}%</span>
                    </div>
                  </div>

                  {/* Due date */}
                  <p className={[
                    'text-[12px] tabular-nums whitespace-nowrap',
                    project.status === 'overdue' ? 'font-semibold text-[#dc2626]' : 'text-text-secondary',
                  ].join(' ')}>
                    {formatDate(project.dueDate)}
                  </p>

                  {/* Team avatars */}
                  <div className="flex -space-x-1.5">
                    {avatarsToShow.map(member => (
                      <div
                        key={member}
                        title={member}
                        className="w-6 h-6 rounded-full bg-accent/15 text-accent text-[10px] font-bold flex items-center justify-center ring-2 ring-white"
                      >
                        {getInitials(member)}
                      </div>
                    ))}
                    {project.team.length > 3 && (
                      <div className="w-6 h-6 rounded-full bg-surface-sunken text-text-tertiary text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                        +{project.team.length - 3}
                      </div>
                    )}
                  </div>

                  {/* Flows + tasks */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-surface-sunken text-text-secondary border border-border-subtle whitespace-nowrap">
                      {project.workflowCount}f
                    </span>
                    <span className={[
                      'text-[10px] font-medium px-1.5 py-0.5 rounded border whitespace-nowrap',
                      project.openTasks > 6
                        ? 'bg-red-50 text-[#dc2626] border-red-100'
                        : 'bg-surface-sunken text-text-secondary border-border-subtle',
                    ].join(' ')}>
                      {project.openTasks}t
                    </span>
                  </div>

                  {/* View link */}
                  <Link
                    href={`/projects/${project.id}`}
                    className="flex items-center gap-0.5 text-[12px] font-medium text-accent hover:text-accent-hover transition-colors whitespace-nowrap"
                  >
                    View
                    <RiArrowRightLine size={12} />
                  </Link>
                </div>
              )
            })
          )}
        </div>

        {/* Completed count hint */}
        {activeFilter === 'all' && (
          <div className="mt-3 flex items-center gap-1.5 text-[12px] text-text-tertiary">
            <RiCheckboxCircleLine size={13} className="text-[#15803d]" />
            <span>{DEMO_PROJECTS.filter(p => p.status === 'completed').length} completed project{DEMO_PROJECTS.filter(p => p.status === 'completed').length !== 1 ? 's' : ''} included above</span>
          </div>
        )}

      </div>
    </div>
  )
}
