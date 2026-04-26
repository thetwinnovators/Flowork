'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import {
  RiAddLine,
  RiSearchLine,
  RiArrowRightLine,
  RiUserLine,
  RiAlertLine,
  RiCheckboxCircleLine,
  RiTimeLine,
} from '@remixicon/react'

// ── Demo data ──────────────────────────────────────────────────────────────────

type StaffStatus = 'active' | 'waiting' | 'offline'

interface StaffMember {
  id: string
  name: string
  role: string
  department: string
  initials: string
  status: StaffStatus
  projects: number
  openTasks: number
  pendingApprovals: number
  workload: number
}

const DEMO_STAFF: StaffMember[] = [
  { id: 's1', name: 'Sofia Morales', role: 'Project Lead',        department: 'Operations',    initials: 'SM', status: 'active',  projects: 4, openTasks: 9,  pendingApprovals: 2, workload: 85 },
  { id: 's2', name: 'James Park',    role: 'Compliance Officer',  department: 'Legal',          initials: 'JP', status: 'active',  projects: 3, openTasks: 5,  pendingApprovals: 1, workload: 60 },
  { id: 's3', name: 'Dana Reed',     role: 'Operations Analyst',  department: 'Operations',    initials: 'DR', status: 'waiting', projects: 3, openTasks: 6,  pendingApprovals: 0, workload: 70 },
  { id: 's4', name: 'Marcus Chen',   role: 'Finance Manager',     department: 'Finance',        initials: 'MC', status: 'active',  projects: 2, openTasks: 3,  pendingApprovals: 4, workload: 45 },
  { id: 's5', name: 'Priya Singh',   role: 'Client Manager',      department: 'Sales',          initials: 'PS', status: 'active',  projects: 5, openTasks: 12, pendingApprovals: 0, workload: 95 },
  { id: 's6', name: 'Tom Bradley',   role: 'Field Supervisor',    department: 'Construction',   initials: 'TB', status: 'offline', projects: 1, openTasks: 2,  pendingApprovals: 0, workload: 20 },
]

// ── Helpers ────────────────────────────────────────────────────────────────────

type FilterKey = 'all' | 'active' | 'overloaded' | 'idle'

const STATUS_CONFIG: Record<StaffStatus, { label: string; color: string; bg: string; dot: string }> = {
  active:  { label: 'Active',  color: '#15803d', bg: '#dcfce7', dot: '#22c55e' },
  waiting: { label: 'Waiting', color: '#b45309', bg: '#fef3c7', dot: '#f59e0b' },
  offline: { label: 'Offline', color: '#6b7280', bg: '#f3f4f6', dot: '#9ca3af' },
}

function workloadColor(w: number): string {
  if (w >= 90) return '#dc2626'
  if (w >= 60) return '#b45309'
  return '#15803d'
}

// ── Component ──────────────────────────────────────────────────────────────────

export default function StaffPage() {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all')
  const [deptFilter, setDeptFilter]     = useState<string>('all')
  const [searchQuery, setSearchQuery]   = useState('')

  const departments = useMemo(() => {
    const depts = Array.from(new Set(DEMO_STAFF.map(s => s.department))).sort()
    return ['all', ...depts]
  }, [])

  const stats = useMemo(() => ({
    total:            DEMO_STAFF.length,
    active:           DEMO_STAFF.filter(s => s.status === 'active').length,
    overloaded:       DEMO_STAFF.filter(s => s.workload >= 90).length,
    approvalsPending: DEMO_STAFF.reduce((sum, s) => sum + s.pendingApprovals, 0),
  }), [])

  const visible = useMemo(() => {
    let list = DEMO_STAFF
    if (activeFilter === 'active')     list = list.filter(s => s.status === 'active')
    if (activeFilter === 'overloaded') list = list.filter(s => s.workload >= 90)
    if (activeFilter === 'idle')       list = list.filter(s => s.workload <= 30)
    if (deptFilter !== 'all')          list = list.filter(s => s.department === deptFilter)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q)
      )
    }
    return list
  }, [activeFilter, deptFilter, searchQuery])

  const FILTER_TABS: { key: FilterKey; label: string }[] = [
    { key: 'all',        label: 'All' },
    { key: 'active',     label: 'Active' },
    { key: 'overloaded', label: 'Overloaded' },
    { key: 'idle',       label: 'Idle' },
  ]

  return (
    <div className="min-h-screen page-gradient">
      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">

        {/* Header */}
        <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-[22px] font-semibold text-text-primary tracking-tight">Staff Members</h1>
            <p className="text-[13px] text-text-secondary mt-1">Manage your team, workloads, and project assignments.</p>
          </div>
          <button type="button" className="btn-primary flex-shrink-0">
            <RiAddLine size={14} />
            Add Member
          </button>
        </div>

        {/* Stat tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Total',             value: stats.total,            icon: <RiUserLine            size={14} className="text-text-tertiary" /> },
            { label: 'Active',            value: stats.active,           icon: <RiCheckboxCircleLine  size={14} className="text-[#15803d]" /> },
            { label: 'Overloaded',        value: stats.overloaded,       icon: <RiAlertLine           size={14} className="text-[#dc2626]" /> },
            { label: 'Approvals Pending', value: stats.approvalsPending, icon: <RiTimeLine            size={14} className="text-[#b45309]" /> },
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
          <div className="flex items-center gap-2 sm:ml-auto">
            <select
              value={deptFilter}
              onChange={e => setDeptFilter(e.target.value)}
              className="h-9 px-3 text-[13px] bg-surface border border-border-default rounded-lg text-text-primary focus:outline-none focus:border-accent transition-colors"
            >
              {departments.map(dept => (
                <option key={dept} value={dept}>
                  {dept === 'all' ? 'All Departments' : dept}
                </option>
              ))}
            </select>
            <div className="relative w-52">
              <RiSearchLine size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none" />
              <input
                type="text"
                placeholder="Search staff…"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full h-9 pl-9 pr-4 text-[13px] bg-surface border border-border-default rounded-lg text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/10 transition-shadow"
              />
            </div>
          </div>
        </div>

        {/* Staff table */}
        <div className="bg-surface rounded-xl border border-[#D9D4CE] shadow-sm overflow-hidden">
          {/* Table header */}
          <div className="hidden lg:grid grid-cols-[1fr_130px_80px_80px_90px_150px_100px_56px] gap-3 px-5 py-2.5 border-b border-[#EBE6DF] bg-surface-sunken">
            {['Member', 'Department', 'Projects', 'Tasks', 'Approvals', 'Workload', 'Status', ''].map(h => (
              <p key={h} className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wide">{h}</p>
            ))}
          </div>

          {visible.length === 0 ? (
            <div className="py-16 text-center px-8">
              <div className="w-10 h-10 rounded-xl bg-surface-sunken flex items-center justify-center mx-auto mb-3">
                <RiUserLine size={20} className="text-text-tertiary" />
              </div>
              <p className="text-[14px] font-medium text-text-primary mb-1">No members found</p>
              <p className="text-[12px] text-text-secondary">Try a different filter, department, or search term.</p>
            </div>
          ) : (
            visible.map((member, idx) => {
              const statusCfg = STATUS_CONFIG[member.status]
              const wColor    = workloadColor(member.workload)
              const isLast    = idx === visible.length - 1

              return (
                <div
                  key={member.id}
                  className={[
                    'flex flex-col lg:grid lg:grid-cols-[1fr_130px_80px_80px_90px_150px_100px_56px] lg:items-center gap-3 px-5 py-3.5 hover:bg-teal-50 transition-colors',
                    !isLast ? 'border-b border-[#EBE6DF]' : '',
                  ].join(' ')}
                >
                  {/* Member name + role */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-accent/15 text-accent text-[12px] font-bold flex items-center justify-center flex-shrink-0">
                      {member.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold text-text-primary truncate leading-snug">{member.name}</p>
                      <p className="text-[12px] text-text-tertiary">{member.role}</p>
                    </div>
                  </div>

                  {/* Department */}
                  <p className="text-[13px] text-text-secondary">{member.department}</p>

                  {/* Projects */}
                  <p className={[
                    'text-[13px] font-semibold tabular-nums',
                    member.projects > 0 ? 'text-accent' : 'text-text-tertiary',
                  ].join(' ')}>
                    {member.projects}
                  </p>

                  {/* Open Tasks */}
                  <p className={[
                    'text-[13px] font-semibold tabular-nums',
                    member.openTasks > 8 ? 'text-[#dc2626]' : member.openTasks > 0 ? 'text-text-primary' : 'text-text-tertiary',
                  ].join(' ')}>
                    {member.openTasks}
                  </p>

                  {/* Pending Approvals */}
                  <p className={[
                    'text-[13px] font-semibold tabular-nums',
                    member.pendingApprovals > 0 ? 'text-[#b45309]' : 'text-text-tertiary',
                  ].join(' ')}>
                    {member.pendingApprovals > 0 ? member.pendingApprovals : '—'}
                  </p>

                  {/* Workload bar */}
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-border-default overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{ width: `${member.workload}%`, background: wColor }}
                        />
                      </div>
                      <span className="text-[11px] font-semibold tabular-nums flex-shrink-0" style={{ color: wColor }}>
                        {member.workload}%
                      </span>
                    </div>
                    {member.workload >= 90 && (
                      <span className="text-[10px] font-semibold text-[#dc2626]">Overloaded</span>
                    )}
                  </div>

                  {/* Status badge */}
                  <span
                    className="inline-flex w-fit items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-md"
                    style={{ background: statusCfg.bg, color: statusCfg.color }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: statusCfg.dot }} />
                    {statusCfg.label}
                  </span>

                  {/* View link */}
                  <Link
                    href={`/staff/${member.id}`}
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

      </div>
    </div>
  )
}
