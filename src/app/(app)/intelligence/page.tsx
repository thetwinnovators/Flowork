'use client'

import { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  RiArrowLeftLine, RiSearchLine, RiRobot2Line,
  RiGitBranchLine, RiDatabase2Line, RiShieldCheckLine,
  RiRadioButtonLine, RiCloseLine, RiLockLine,
  RiAddLine, RiSave3Line, RiDeleteBinLine,
  RiArrowRightSLine, RiFullscreenLine, RiFullscreenExitLine,
} from '@remixicon/react'
import { NeuralNetViz, NODE_DESC, NODE_CONNECTS } from '@/components/ui/NeuralNetViz'
import { useIntelligenceData } from '@/lib/intelligence/useIntelligenceData'
import { useAuth } from '@/lib/auth/context'

// ─── Neural topology helpers ──────────────────────────────────────────────────
function neuralPath(bp: number[][], s: number, cx: number, cy: number): string {
  const pts = bp.map(([x, y]) => [cx + x * s, cy + y * s])
  const n = pts.length
  let d = `M ${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`
  for (let j = 0; j < n; j++) {
    const p0 = pts[(j - 1 + n) % n], p1 = pts[j], p2 = pts[(j + 1) % n], p3 = pts[(j + 2) % n]
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6
    d += ` C ${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`
  }
  return d + ' Z'
}

const NP_LEFT_OUTER  = [[0,-300],[200,-240],[250,20],[200,280],[20,320],[-180,250],[-250,0],[-150,-280]]
const NP_LEFT_INNER  = [[30,-260],[240,-160],[280,60],[190,270],[0,300],[-170,240],[-270,20],[-200,-200]]
const NP_RIGHT_OUTER = [[0,-300],[-200,-240],[-250,20],[-200,280],[-20,320],[180,250],[250,0],[150,-280]]
const NP_RIGHT_INNER = [[-30,-260],[-240,-160],[-280,60],[-190,270],[0,300],[170,240],[270,20],[200,-200]]
const NP_CEREB       = [[0,-120],[120,-80],[170,0],[120,90],[0,130],[-120,90],[-170,0],[-120,-80]]

// ─── Node metadata ────────────────────────────────────────────────────────────

type NodeType = 'input' | 'ai' | 'rule' | 'memory' | 'output' | 'integration' | 'signal' | 'entity' | 'attribute'

const NODE_META: Record<string, {
  label: string; type: NodeType; dataSource: string; connects: string[]
}> = {
  in0: { label: 'Invoice',   type: 'input',  dataSource: 'job_runs · api_task',              connects: NODE_CONNECTS['in0'] },
  in1: { label: 'Email',     type: 'input',  dataSource: 'inbound_emails · received',        connects: NODE_CONNECTS['in1'] },
  in2: { label: 'Schedule',  type: 'input',  dataSource: 'flow_cards · ScheduleTrigger',     connects: NODE_CONNECTS['in2'] },
  in3: { label: 'Documents', type: 'input',  dataSource: 'doc_collection_requests · submissions', connects: NODE_CONNECTS['in3'] },
  in4: { label: 'Contacts',  type: 'input',  dataSource: 'subcontractors · contacts',        connects: NODE_CONNECTS['in4'] },
  in5: { label: 'Employees', type: 'input',  dataSource: 'users · team members',             connects: NODE_CONNECTS['in5'] },
  ig0: { label: 'Gmail',      type: 'integration', dataSource: 'Gmail API · thread history',          connects: NODE_CONNECTS['ig0'] },
  ig1: { label: 'Slack',      type: 'integration', dataSource: 'Slack API · channel messages',        connects: NODE_CONNECTS['ig1'] },
  ig2: { label: 'Accounting', type: 'integration', dataSource: 'QuickBooks · Stripe payments',        connects: NODE_CONNECTS['ig2'] },
  sg0: { label: 'Payment',    type: 'signal',      dataSource: 'Memory · payment_history (derived)',  connects: NODE_CONNECTS['sg0'] },
  sg1: { label: 'Profile',    type: 'signal',      dataSource: 'Memory · client_profile (derived)',   connects: NODE_CONNECTS['sg1'] },
  sg2: { label: 'Trust',      type: 'signal',      dataSource: 'Memory · trust_score (composite)',    connects: NODE_CONNECTS['sg2'] },
  ai0: { label: 'Classify',  type: 'ai',     dataSource: 'Claude API · classification', connects: NODE_CONNECTS['ai0'] },
  ai1: { label: 'Extract',   type: 'ai',     dataSource: 'Claude API · extraction',     connects: NODE_CONNECTS['ai1'] },
  ai2: { label: 'Intent',    type: 'ai',     dataSource: 'Claude API · intent',         connects: NODE_CONNECTS['ai2'] },
  ru0: { label: 'Approve?',  type: 'rule',   dataSource: 'flow_cards · ConditionRule',  connects: NODE_CONNECTS['ru0'] },
  ru1: { label: 'Amount',    type: 'rule',   dataSource: 'flow_cards · ConditionRule',  connects: NODE_CONNECTS['ru1'] },
  ru2: { label: 'Route',     type: 'rule',   dataSource: 'flow_cards · ConditionRule',  connects: NODE_CONNECTS['ru2'] },
  mem: { label: 'Memory',    type: 'memory', dataSource: 'Supabase · tenant context',   connects: NODE_CONNECTS['mem'] },
  ou0: { label: 'Execute',   type: 'output', dataSource: 'job_runs · browser_task',     connects: NODE_CONNECTS['ou0'] },
  ou1: { label: 'Alert',     type: 'output', dataSource: 'job_runs · browser_task',     connects: NODE_CONNECTS['ou1'] },
  // Entity nodes — real business objects that flow into the processing pipeline
  ent_client:   { label: 'Client',   type: 'entity',    dataSource: 'clients · tenant records',         connects: NODE_CONNECTS['ent_client']   },
  ent_project:  { label: 'Project',  type: 'entity',    dataSource: 'projects · engagements',           connects: NODE_CONNECTS['ent_project']  },
  ent_vendor:   { label: 'Vendor',   type: 'entity',    dataSource: 'vendors · subcontractors',         connects: NODE_CONNECTS['ent_vendor']   },
  ent_contract: { label: 'Contract', type: 'entity',    dataSource: 'contracts · agreements',           connects: NODE_CONNECTS['ent_contract'] },
  ent_task:     { label: 'Task',     type: 'entity',    dataSource: 'tasks · project_items',            connects: NODE_CONNECTS['ent_task']     },
  ent_staff:    { label: 'Staff Member', type: 'entity', dataSource: 'users · team_members',             connects: NODE_CONNECTS['ent_staff']    },
  // Attribute nodes — metadata properties that enrich entity records
  attr_loc:      { label: 'Location',        type: 'attribute', dataSource: 'addresses · service_zones',         connects: NODE_CONNECTS['attr_loc']      },
  attr_tz:       { label: 'Timezone',        type: 'attribute', dataSource: 'timezone · clients, vendors, staff', connects: NODE_CONNECTS['attr_tz']       },
  attr_rate:     { label: 'Rate',            type: 'attribute', dataSource: 'billing_rates · cost_rates',        connects: NODE_CONNECTS['attr_rate']     },
  attr_status:   { label: 'Status',          type: 'attribute', dataSource: 'lifecycle_status · state_machine',  connects: NODE_CONNECTS['attr_status']   },
  attr_due:      { label: 'Due Date',        type: 'attribute', dataSource: 'deadlines · schedule_triggers',     connects: NODE_CONNECTS['attr_due']      },
  attr_phone:    { label: 'Phone Number',    type: 'attribute', dataSource: 'contacts · phone_numbers',          connects: NODE_CONNECTS['attr_phone']    },
  attr_email:    { label: 'Email Address',   type: 'attribute', dataSource: 'contacts · email_addresses',        connects: NODE_CONNECTS['attr_email']    },
  attr_priority: { label: 'Priority',        type: 'attribute', dataSource: 'priority_levels · urgency_flags',   connects: NODE_CONNECTS['attr_priority'] },
  attr_start:    { label: 'Start Date',      type: 'attribute', dataSource: 'start_dates · kickoff_triggers',    connects: NODE_CONNECTS['attr_start']    },
  attr_end:      { label: 'End Date',        type: 'attribute', dataSource: 'end_dates · expiry_triggers',       connects: NODE_CONNECTS['attr_end']      },
  attr_terms:    { label: 'Payment Terms',   type: 'attribute', dataSource: 'payment_terms · net_days',          connects: NODE_CONNECTS['attr_terms']    },
  attr_tax_id:   { label: 'Tax ID / EIN',    type: 'attribute', dataSource: 'tax_identifiers · ein_records',     connects: NODE_CONNECTS['attr_tax_id']   },
  attr_license:  { label: 'License #',       type: 'attribute', dataSource: 'licenses · compliance_records',     connects: NODE_CONNECTS['attr_license']  },
  attr_trade:    { label: 'Trade / Specialty', type: 'attribute', dataSource: 'trades · skill_categories',       connects: NODE_CONNECTS['attr_trade']    },
  attr_comms:    { label: 'Comms Preference', type: 'attribute', dataSource: 'comms_prefs · channel_settings',   connects: NODE_CONNECTS['attr_comms']    },
}

const TYPE_COLOR: Record<NodeType, { text: string; bg: string; border: string }> = {
  input:       { text: 'text-blue-400',    bg: 'bg-blue-500/10',    border: 'border-blue-500/20' },
  ai:          { text: 'text-teal-400',    bg: 'bg-teal-500/10',    border: 'border-teal-500/20' },
  rule:        { text: 'text-amber-400',   bg: 'bg-amber-500/10',   border: 'border-amber-500/20' },
  memory:      { text: 'text-accent',       bg: 'bg-accent/10',      border: 'border-accent/20' },
  output:      { text: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
  integration: { text: 'text-cyan-400',    bg: 'bg-cyan-500/10',    border: 'border-cyan-500/20' },
  signal:      { text: 'text-pink-400',    bg: 'bg-pink-500/10',    border: 'border-pink-500/20' },
  entity:      { text: 'text-orange-400',  bg: 'bg-orange-500/10',  border: 'border-orange-500/20' },
  attribute:   { text: 'text-slate-400',   bg: 'bg-slate-500/10',   border: 'border-slate-500/20' },
}

const LEGEND = [
  { color: '#f97316', label: 'Business Entity' },
  { color: '#94a3b8', label: 'Attribute' },
  { color: '#3b82f6', label: 'Data Input' },
  { color: '#06b6d4', label: 'Integration' },
  { color: '#14b8a6', label: 'Neural (AI)' },
  { color: '#f59e0b', label: 'Rule Engine' },
  { color: '#8b5cf6', label: 'Memory' },
  { color: '#ec4899', label: 'Derived Signal' },
  { color: '#10b981', label: 'Action Output' },
]

const ALL_NODES = Object.entries(NODE_META)

// Hex dot colors (match the canvas RGB palette) for use outside the dark panel
const TYPE_DOT: Record<NodeType, string> = {
  input:       '#3b82f6',
  integration: '#06b6d4',
  ai:          '#14b8a6',
  rule:        '#f59e0b',
  memory:      '#8b5cf6',
  signal:      '#ec4899',
  output:      '#10b981',
  entity:      '#f97316',
  attribute:   '#94a3b8',
}

// Inbound connections (who feeds INTO this node) — derived from NODE_CONNECTS
const NODE_INBOUND: Record<string, string[]> = (() => {
  const inb: Record<string, string[]> = {}
  for (const [src, targets] of Object.entries(NODE_CONNECTS)) {
    for (const t of targets) {
      if (!inb[t]) inb[t] = []
      inb[t].push(src)
    }
  }
  return inb
})()

// Short type-aware sentence describing the node's role in the flow
const TYPE_ROLE_NOTE: Record<NodeType, string> = {
  input:       'This is where raw data enters the system.',
  integration: 'Third-party data pulled live from external APIs for context.',
  ai:          "Claude's output here is advisory — rules make the final call.",
  rule:        'Deterministic gate — same inputs always produce the same decision.',
  memory:      'Persistent store; updated from every flow run.',
  signal:      'Derived pattern recomputed from memory, not raw input.',
  output:      'Terminal action executed only after a rule gate approves.',
  entity:      'Real business object — client, project, vendor, or staff — that feeds data into the pipeline.',
  attribute:   'Metadata property that enriches entity records and drives scheduling, routing, and rate logic.',
}

function describeConnections(meta: { label: string; type: NodeType }, inbound: string[], outbound: string[]) {
  const parts: string[] = []
  if (inbound.length)  parts.push(`receives from ${inbound.join(', ')}`)
  if (outbound.length) parts.push(`flows to ${outbound.join(', ')}`)
  const main = parts.length
    ? `${meta.label} ${parts.join(' and ')}.`
    : `${meta.label} is a terminal node with no connections.`
  return `${main} ${TYPE_ROLE_NOTE[meta.type]}`
}

const NODE_GROUPS: { label: string; type: NodeType; ids: string[] }[] = [
  { label: 'Business Entities', type: 'entity',      ids: ['ent_client','ent_project','ent_vendor','ent_contract','ent_task','ent_staff'] },
  { label: 'Attributes',        type: 'attribute',   ids: ['attr_loc','attr_tz','attr_phone','attr_email','attr_rate','attr_terms','attr_status','attr_due','attr_priority','attr_start','attr_end','attr_tax_id','attr_license','attr_trade','attr_comms'] },
  { label: 'Triggers & Inputs', type: 'input',       ids: ['in0','in1','in2','in3','in4','in5'] },
  { label: 'Integrations',      type: 'integration', ids: ['ig0','ig1','ig2'] },
  { label: 'Neural (AI)',       type: 'ai',          ids: ['ai0','ai1','ai2'] },
  { label: 'Memory',            type: 'memory',      ids: ['mem'] },
  { label: 'Derived Signals',   type: 'signal',      ids: ['sg0','sg1','sg2'] },
  { label: 'Rule Engine',       type: 'rule',        ids: ['ru0','ru1','ru2'] },
  { label: 'Outputs',           type: 'output',      ids: ['ou0','ou1'] },
]

// ─── Seed Memory ─────────────────────────────────────────────────────────────

type SeedCategory = 'business_context' | 'client_preference' | 'workflow_rule' | 'team_knowledge'
type SeedStatus   = 'validated' | 'active' | 'learning'

interface SeedEntry {
  id:         string
  category:   SeedCategory
  content:    string
  confidence: number
  status:     SeedStatus
  addedAt:    string
}

const SEED_CATEGORY_CONFIG: Record<SeedCategory, {
  label: string; color: string; bg: string; border: string
}> = {
  business_context:  { label: 'Business Context',  color: 'text-blue-700',   bg: 'bg-blue-50',   border: 'border-blue-200'   },
  client_preference: { label: 'Client Preference', color: 'text-teal-700',   bg: 'bg-teal-50',   border: 'border-teal-200'   },
  workflow_rule:     { label: 'Workflow Rule',      color: 'text-amber-700',  bg: 'bg-amber-50',  border: 'border-amber-200'  },
  team_knowledge:    { label: 'Team Knowledge',     color: 'text-orange-700', bg: 'bg-orange-50', border: 'border-orange-200' },
}

const SEED_STATUS_CONFIG: Record<SeedStatus, {
  label: string; color: string; bg: string; border: string
}> = {
  validated: { label: 'Validated', color: 'text-emerald-700', bg: 'bg-emerald-50', border: 'border-emerald-200' },
  active:    { label: 'Active',    color: 'text-teal-700',    bg: 'bg-teal-50',    border: 'border-teal-200'   },
  learning:  { label: 'Learning',  color: 'text-amber-700',   bg: 'bg-amber-50',   border: 'border-amber-200'  },
}

const SEED_FILTER_TABS: { key: string; label: string }[] = [
  { key: 'all',              label: 'All'              },
  { key: 'workflow_rule',    label: 'Workflow Rules'   },
  { key: 'client_preference',label: 'Client Prefs'    },
  { key: 'business_context', label: 'Business Context'},
  { key: 'team_knowledge',   label: 'Team Knowledge'  },
]

const DEMO_SEED_ENTRIES: SeedEntry[] = [
  {
    id: 'sm1', category: 'workflow_rule', status: 'validated', confidence: 1.0, addedAt: '2026-03-10',
    content: 'Invoices over $10,000 always require owner approval before sending.',
  },
  {
    id: 'sm2', category: 'client_preference', status: 'validated', confidence: 0.92, addedAt: '2026-03-14',
    content: 'Miller & Sons Plumbing pays within 7 days when reminded by email — no calls needed.',
  },
  {
    id: 'sm3', category: 'business_context', status: 'learning', confidence: 0.71, addedAt: '2026-03-22',
    content: 'Construction sector clients prefer direct calls over automated reminders for time-sensitive tasks.',
  },
  {
    id: 'sm4', category: 'team_knowledge', status: 'active', confidence: 0.85, addedAt: '2026-04-01',
    content: 'Sofia handles all Operations approvals when Marcus is unavailable or out of office.',
  },
  {
    id: 'sm5', category: 'workflow_rule', status: 'validated', confidence: 1.0, addedAt: '2026-04-05',
    content: 'Lease renewal outreach starts 90 days before expiry — not the default 30 days.',
  },
  {
    id: 'sm6', category: 'client_preference', status: 'active', confidence: 0.78, addedAt: '2026-04-10',
    content: 'Riverside Construction requires physical invoice copies sent alongside the digital version.',
  },
]

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function IntelligencePage() {
  const { role, isLoading } = useAuth()
  const router = useRouter()

  // Redirect staff — only admins and founders may access this page
  useEffect(() => {
    if (!isLoading && role === 'staff') {
      router.replace('/dashboard')
    }
  }, [role, isLoading, router])

  const { metrics, activeNodeIds, nodeHeat, isLive } = useIntelligenceData()

  const [searchQuery,    setSearchQuery]    = useState('')
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [searchFocused,  setSearchFocused]  = useState(false)
  // ── Fullscreen animation state machine ──────────────────────────────────
  // idle → expanding (fixed at captured rect, no transition) → full (animated to inset-0)
  // full → shrinking (animated back to captured rect) → idle (back to flow)
  type FsPhase = 'idle' | 'expanding' | 'full' | 'shrinking'
  const [fsPhase, setFsPhase] = useState<FsPhase>('idle')
  const [capturedRect, setCapturedRect] = useState<{ top: number; left: number; right: number; bottom: number } | null>(null)
  const canvasContainerRef = useRef<HTMLDivElement>(null)
  const FS_DURATION = 420

  const enterFullscreen = useCallback(() => {
    const el = canvasContainerRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const vw = window.innerWidth
    const vh = window.innerHeight
    setCapturedRect({ top: r.top, left: r.left, right: vw - r.right, bottom: vh - r.bottom })
    setFsPhase('expanding')
    // Double rAF: let the browser paint the "fixed at original position" frame first
    requestAnimationFrame(() => requestAnimationFrame(() => setFsPhase('full')))
  }, [])

  const exitFullscreen = useCallback(() => {
    setFsPhase('shrinking')
    setTimeout(() => {
      setFsPhase('idle')
      setCapturedRect(null)
    }, FS_DURATION)
  }, [FS_DURATION])

  const isFullscreen = fsPhase === 'full' || fsPhase === 'expanding'
  const isFixed = fsPhase !== 'idle'

  // ESC to exit fullscreen network view — must be after fsPhase/exitFullscreen declarations
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && fsPhase === 'full') exitFullscreen()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [fsPhase, exitFullscreen])

  // All groups collapsed by default; user expands individually
  const [openGroups, setOpenGroups] = useState<Set<string>>(new Set())

  function toggleGroup(label: string) {
    setOpenGroups(prev => {
      const next = new Set(prev)
      if (next.has(label)) next.delete(label)
      else next.add(label)
      return next
    })
  }

  // Seed memory
  const [seedEntries,  setSeedEntries]  = useState<SeedEntry[]>(DEMO_SEED_ENTRIES)
  const [seedFilter,   setSeedFilter]   = useState('all')
  const [showAddForm,  setShowAddForm]  = useState(false)
  const [newFact,      setNewFact]      = useState('')
  const [newCategory,  setNewCategory]  = useState<SeedCategory>('workflow_rule')

  // Search results
  const q = searchQuery.trim().toLowerCase()
  const searchResults = useMemo(() =>
    q ? ALL_NODES.filter(([, m]) =>
      m.label.toLowerCase().includes(q) ||
      m.type.toLowerCase().includes(q)   ||
      NODE_DESC[ALL_NODES.find(([,mm]) => mm === m)?.[0] ?? '']?.toLowerCase().includes(q)
    ) : [],
  [q])

  const selectedMeta = selectedNodeId ? NODE_META[selectedNodeId] : null
  const selectedDesc = selectedNodeId ? NODE_DESC[selectedNodeId] : null

  function handleNodeClick(id: string | null) {
    setSelectedNodeId(prev => prev === id ? null : id)
    if (id) setSearchQuery('')
  }

  function handleSearchResultClick(id: string) {
    setSelectedNodeId(id)
    setSearchQuery(NODE_META[id].label)
    setSearchFocused(false)
  }

  // Loading or access denied guard
  if (isLoading) return null
  if (role === 'staff') return (
    <div className="min-h-screen page-gradient flex items-center justify-center">
      <div className="text-center">
        <div className="w-12 h-12 rounded-full bg-surface border border-border-default flex items-center justify-center mx-auto mb-4">
          <RiLockLine size={20} className="text-text-tertiary" />
        </div>
        <h2 className="text-[15px] font-semibold text-text-primary mb-1">Admin access required</h2>
        <p className="text-[13px] text-text-secondary">The AI Engine is only available to account administrators.</p>
        <Link href="/dashboard" className="mt-5 inline-flex items-center gap-1.5 text-sm text-accent hover:underline">
          <RiArrowLeftLine size={14} /> Back to Dashboard
        </Link>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen page-gradient">

      <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto">

        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-[28px] font-bold text-text-primary" style={{ letterSpacing: '-0.03em' }}>
              Flow Map
            </h1>
            <p className="text-sm text-text-secondary mt-1 max-w-2xl">
              How Flowerk.io combines neural classification, deterministic rule gates, and persistent
              tenant memory to automate your back office — accurately and auditably.
            </p>
          </div>

          {/* Live badge */}
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[12px] font-medium flex-shrink-0 ${
            isLive
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-surface border-border-default text-text-tertiary'
          }`}>
            <RiRadioButtonLine size={12} className={isLive ? 'text-emerald-500 animate-pulse' : ''} />
            {isLive ? `Live · ${metrics.activeJobs} active` : 'Demo data'}
          </div>
        </div>

        {/* ── 4-stage agent pipeline ───────────────────────────────────────── */}
        <div className="mb-6 rounded-2xl border border-border-default bg-surface overflow-hidden">
          <div className="px-5 py-2.5 border-b border-border-subtle bg-surface-sunken flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-text-tertiary">
              Agent Intelligence Pipeline
            </p>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] text-text-tertiary">4-stage loop · always running</span>
            </div>
          </div>

          <div className="grid grid-cols-4 divide-x divide-border-subtle">
            {/* Stage 1 — Understand Intent */}
            <div className="px-5 py-4">
              <div className="flex items-center gap-2 mb-2">
                <RiRobot2Line size={14} className="text-teal-500" />
                <p className="text-[13px] font-semibold text-text-primary">Understand Intent</p>
              </div>
              <p className="text-[11px] text-text-secondary leading-relaxed mb-2">
                AI reads incoming data, classifies purpose, and extracts structured meaning from every signal.
              </p>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" style={{ boxShadow: '0 0 4px rgba(16,185,129,0.7)' }} />
                <span className="text-[11px] text-emerald-600 font-medium">
                  {activeNodeIds.filter(n => n.startsWith('ai') || n.startsWith('in')).length} signals active
                </span>
              </div>
              <p className="text-[10px] text-text-tertiary mt-1">Classification · Extraction · Intent</p>
            </div>

            {/* Stage 2 — Coordinate Action */}
            <div className="px-5 py-4">
              <div className="flex items-center gap-2 mb-2">
                <RiGitBranchLine size={14} className="text-amber-500" />
                <p className="text-[13px] font-semibold text-text-primary">Coordinate Action</p>
              </div>
              <p className="text-[11px] text-text-secondary leading-relaxed mb-2">
                Rule engine routes decisions, assigns workflows, and coordinates staff and tools without ambiguity.
              </p>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" style={{ boxShadow: '0 0 4px rgba(16,185,129,0.7)' }} />
                <span className="text-[11px] text-emerald-600 font-medium">
                  {metrics.activeJobs} actions in progress
                </span>
              </div>
              <p className="text-[10px] text-text-tertiary mt-1">Routing · Assignment · Execution</p>
            </div>

            {/* Stage 3 — Retain Context */}
            <div className="px-5 py-4">
              <div className="flex items-center gap-2 mb-2">
                <RiDatabase2Line size={14} className="text-accent" />
                <p className="text-[13px] font-semibold text-text-primary">Retain Context</p>
              </div>
              <p className="text-[11px] text-text-secondary leading-relaxed mb-2">
                Every event, decision, and outcome is stored in the tenant knowledge graph — durable and queryable.
              </p>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" style={{ boxShadow: '0 0 4px rgba(16,185,129,0.7)' }} />
                <span className="text-[11px] text-emerald-600 font-medium">
                  {metrics.completedToday * 4 + 620} context entries
                </span>
              </div>
              <p className="text-[10px] text-text-tertiary mt-1">Memory · Patterns · Relationships</p>
            </div>

            {/* Stage 4 — Reliable Outcomes */}
            <div className="px-5 py-4">
              <div className="flex items-center gap-2 mb-2">
                <RiShieldCheckLine size={14} className="text-emerald-500" />
                <p className="text-[13px] font-semibold text-text-primary">Reliable Outcomes</p>
              </div>
              <p className="text-[11px] text-text-secondary leading-relaxed mb-2">
                Verified results with full audit trails — deterministic gates drive every action, never model probability alone.
              </p>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" style={{ boxShadow: '0 0 4px rgba(16,185,129,0.7)' }} />
                <span className="text-[11px] text-emerald-600 font-medium">
                  {metrics.completedToday} verified today · {metrics.successRate}% success
                </span>
              </div>
              <p className="text-[10px] text-text-tertiary mt-1">Audit · Determinism · Trust</p>
            </div>
          </div>
        </div>

        {/* ─────────── Intelligence console — glass sidebar floats over full-width canvas ─────────── */}
        <style>{`
          .intel-sidebar-scroll::-webkit-scrollbar { width: 4px; }
          .intel-sidebar-scroll::-webkit-scrollbar-track { background: transparent; }
          .intel-sidebar-scroll::-webkit-scrollbar-thumb { background: rgba(20,184,166,0.45); border-radius: 9999px; }
          .intel-sidebar-scroll::-webkit-scrollbar-thumb:hover { background: rgba(20,184,166,0.75); }
        `}</style>
        <div className="relative">

          {/* Glass sidebar — absolutely positioned over the canvas */}
          <aside
            className={[
              'w-[250px] flex flex-col rounded-2xl overflow-hidden',
              isFixed
                ? 'fixed top-[48px] left-3 z-[60]'
                : 'absolute top-[48px] left-3 z-20 max-h-[544px]',
            ].join(' ')}
            style={{
              maxHeight: isFixed ? 'calc(100vh - 60px)' : undefined,
              background: 'rgba(6,10,22,0.68)',
              backdropFilter: 'blur(22px) saturate(1.6)',
              WebkitBackdropFilter: 'blur(22px) saturate(1.6)',
              border: '1px solid rgba(255,255,255,0.11)',
              boxShadow: '0 8px 40px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.06)',
              // Override design tokens so existing classes render light-on-dark
              '--text-primary':   'rgba(255,255,255,0.90)',
              '--text-secondary': 'rgba(255,255,255,0.62)',
              '--text-tertiary':  'rgba(255,255,255,0.38)',
              '--border-subtle':  'rgba(255,255,255,0.08)',
              '--border-default': 'rgba(255,255,255,0.11)',
              '--surface-sunken': 'rgba(255,255,255,0.06)',
              '--surface':        'rgba(255,255,255,0.03)',
            } as React.CSSProperties}
          >

            {/* Search header */}
            <div className="px-3 py-3 border-b border-border-subtle flex-shrink-0">
              <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg" style={{ background: 'rgba(255,255,255,0.07)' }}>
                <RiSearchLine size={13} className="text-text-tertiary flex-shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
                  placeholder="Search nodes..."
                  className="flex-1 bg-transparent text-[12px] text-text-primary placeholder-text-tertiary outline-none min-w-0"
                />
                {searchQuery && (
                  <button onClick={() => { setSearchQuery(''); setSelectedNodeId(null) }}
                    className="text-text-tertiary hover:text-text-primary transition-colors flex-shrink-0"
                  >
                    <RiCloseLine size={13} />
                  </button>
                )}
              </div>
            </div>

            {/* Body — three modes */}
            <div className="flex-1 overflow-y-auto intel-sidebar-scroll">

              {/* MODE 1: Search results */}
              {q && searchResults.length > 0 && !selectedNodeId && (
                <div className="p-2">
                  <p className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-text-tertiary">
                    {searchResults.length} match{searchResults.length === 1 ? '' : 'es'}
                  </p>
                  {searchResults.map(([id, meta]) => {
                    const col = TYPE_COLOR[meta.type]
                    return (
                      <button key={id} onMouseDown={() => handleSearchResultClick(id)}
                        className="w-full flex items-start gap-2.5 px-2 py-2 rounded-lg hover:bg-surface-sunken transition-colors text-left"
                      >
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md border ${col.text} ${col.bg} ${col.border} flex-shrink-0 mt-0.5`}>
                          {meta.type.slice(0,2).toUpperCase()}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-[12px] font-semibold text-text-primary truncate">{meta.label}</p>
                          <p className="text-[11px] text-text-tertiary leading-snug line-clamp-2">{NODE_DESC[id]}</p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
              {q && searchResults.length === 0 && !selectedNodeId && (
                <div className="p-6 text-center">
                  <p className="text-[12px] text-text-tertiary">No nodes match &ldquo;{searchQuery}&rdquo;</p>
                </div>
              )}

              {/* MODE 2: Node detail (triggered by canvas click or list click) */}
              {selectedNodeId && selectedMeta && (
                <div>
                  {/* Back button + X close */}
                  <div className="flex items-center" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                    <button
                      onClick={() => setSelectedNodeId(null)}
                      className="flex items-center gap-1.5 px-4 py-2.5 flex-1 text-left text-[11px] text-text-secondary hover:text-text-primary hover:bg-surface-sunken transition-colors"
                    >
                      <RiArrowLeftLine size={12} />
                      All nodes
                    </button>
                    <button
                      onClick={() => setSelectedNodeId(null)}
                      aria-label="Close node detail"
                      className="px-3 py-2.5 text-text-tertiary hover:text-text-primary transition-colors flex-shrink-0"
                    >
                      <RiCloseLine size={14} />
                    </button>
                  </div>

                  <div className="p-4">
                    {/* Icon + type badge + active pill */}
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${TYPE_COLOR[selectedMeta.type].bg}`}>
                        <span className={`text-[9px] font-bold ${TYPE_COLOR[selectedMeta.type].text}`}>
                          {selectedMeta.type.slice(0,2).toUpperCase()}
                        </span>
                      </div>
                      <h3 className="text-[15px] font-semibold text-text-primary">{selectedMeta.label}</h3>
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md border ${TYPE_COLOR[selectedMeta.type].text} ${TYPE_COLOR[selectedMeta.type].bg} ${TYPE_COLOR[selectedMeta.type].border}`}>
                        {selectedMeta.type.toUpperCase()}
                      </span>
                      {activeNodeIds.includes(selectedNodeId) && (
                        <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 animate-pulse">
                          ACTIVE
                        </span>
                      )}
                    </div>

                    <p className="text-[12px] text-text-secondary leading-relaxed mb-4">{selectedDesc}</p>

                    <div className="space-y-3 text-[11px]">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-text-tertiary mb-1">Data source</p>
                        <p className="font-mono text-text-secondary break-all">{selectedMeta.dataSource}</p>
                      </div>

                      {(() => {
                        const inbound  = NODE_INBOUND[selectedNodeId] ?? []
                        const outbound = selectedMeta.connects
                        if (inbound.length === 0 && outbound.length === 0) return null
                        const inboundLabels  = inbound.map(id => NODE_META[id]?.label).filter(Boolean) as string[]
                        const outboundLabels = outbound.map(id => NODE_META[id]?.label).filter(Boolean) as string[]
                        return (
                          <>
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-wide text-text-tertiary mb-1.5">How it connects</p>
                              <p className="text-[12px] text-text-secondary leading-relaxed">
                                {describeConnections(selectedMeta, inboundLabels, outboundLabels)}
                              </p>
                            </div>

                            {inbound.length > 0 && (
                              <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wide text-text-tertiary mb-1.5">
                                  Receives from ({inbound.length})
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                  {inbound.map(id => {
                                    const target = NODE_META[id]
                                    if (!target) return null
                                    const col = TYPE_COLOR[target.type]
                                    return (
                                      <button key={id} onClick={() => setSelectedNodeId(id)}
                                        className={`flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] hover:opacity-80 transition-opacity ${col.text} ${col.bg} ${col.border}`}
                                      >
                                        <span className="font-medium">{target.label}</span>
                                      </button>
                                    )
                                  })}
                                </div>
                              </div>
                            )}

                            {outbound.length > 0 && (
                              <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wide text-text-tertiary mb-1.5">
                                  Sends to ({outbound.length})
                                </p>
                                <div className="flex flex-wrap gap-1.5">
                                  {outbound.map(id => {
                                    const target = NODE_META[id]
                                    if (!target) return null
                                    const col = TYPE_COLOR[target.type]
                                    return (
                                      <button key={id} onClick={() => setSelectedNodeId(id)}
                                        className={`flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] hover:opacity-80 transition-opacity ${col.text} ${col.bg} ${col.border}`}
                                      >
                                        <span className="font-medium">{target.label}</span>
                                      </button>
                                    )
                                  })}
                                </div>
                              </div>
                            )}
                          </>
                        )
                      })()}
                    </div>
                  </div>
                </div>
              )}

              {/* MODE 3: Collapsible node directory (default) */}
              {!selectedNodeId && !q && (
                <div className="py-1">
                  {NODE_GROUPS.map(group => {
                    const isOpen     = openGroups.has(group.label)
                    const activeCount = group.ids.filter(id => activeNodeIds.includes(id)).length
                    return (
                      <div key={group.label}>
                        {/* Category header — click to expand / collapse */}
                        <button
                          onClick={() => toggleGroup(group.label)}
                          className="w-full px-4 py-2 flex items-center gap-2 hover:bg-surface-sunken transition-colors text-left"
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                            style={{ background: TYPE_DOT[group.type] }}
                          />
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-text-tertiary flex-1">
                            {group.label}
                          </p>
                          {activeCount > 0 && (
                            <span className="text-[9px] text-emerald-600 font-semibold flex-shrink-0">
                              {activeCount} live
                            </span>
                          )}
                          <span className="text-[10px] text-text-tertiary tabular-nums flex-shrink-0 mr-0.5">
                            {group.ids.length}
                          </span>
                          <RiArrowRightSLine
                            size={13}
                            className={`text-text-tertiary flex-shrink-0 transition-transform duration-150 ${isOpen ? 'rotate-90' : ''}`}
                          />
                        </button>

                        {/* Expanded node list */}
                        {isOpen && group.ids.map(id => {
                          const meta     = NODE_META[id]
                          if (!meta) return null
                          const isActive = activeNodeIds.includes(id)
                          const isSel    = selectedNodeId === id
                          return (
                            <button key={id}
                              onClick={() => setSelectedNodeId(prev => prev === id ? null : id)}
                              className={`w-full pl-8 pr-3 py-1.5 flex items-center gap-2 text-left transition-colors ${
                                isSel ? 'bg-accent/10' : 'hover:bg-surface-sunken'
                              }`}
                            >
                              <span className={`text-[12px] flex-1 truncate ${
                                isSel ? 'font-semibold text-accent' : 'text-text-primary'
                              }`}>
                                {meta.label}
                              </span>
                              {isActive && (
                                <span
                                  className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0"
                                  style={{ boxShadow: '0 0 4px rgba(16,185,129,0.7)' }}
                                />
                              )}
                            </button>
                          )
                        })}
                      </div>
                    )
                  })}

                  {/* Footer hint */}
                  <div className="px-4 pt-3 pb-4 mt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                    <p className="text-[10px] text-text-tertiary leading-relaxed">
                      Click a category to expand, then select any node to inspect it — or click directly on the canvas.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </aside>

          {/* Placeholder — holds layout space while canvas is fixed during animation */}
          {isFixed && (
            <div
              className="rounded-2xl flex-shrink-0"
              style={{ height: capturedRect ? window.innerHeight - capturedRect.top - capturedRect.bottom : 640 }}
            />
          )}

          {/* Full-width canvas — animated fullscreen expansion */}
          <div
            ref={canvasContainerRef}
            className="flex flex-col overflow-hidden"
            style={{
              // Always-present shape styles
              background: '#05070f',
              // Fixed positioning during animation / fullscreen
              ...(isFixed
                ? {
                    position: 'fixed' as const,
                    zIndex: 50,
                    // expanding → start at exact captured position (no visual jump)
                    // full      → animate to inset-0
                    // shrinking → animate back to captured position
                    top:    fsPhase === 'full' ? 0 : (capturedRect?.top ?? 0),
                    left:   fsPhase === 'full' ? 0 : (capturedRect?.left ?? 0),
                    right:  fsPhase === 'full' ? 0 : (capturedRect?.right ?? 0),
                    bottom: fsPhase === 'full' ? 0 : (capturedRect?.bottom ?? 0),
                    borderRadius: fsPhase === 'full' ? 0 : '1rem',
                    border: 'none',
                    // Transition only during the animated phases (full ↔ shrinking)
                    transition: (fsPhase === 'full' || fsPhase === 'shrinking')
                      ? `top ${FS_DURATION}ms cubic-bezier(0.4,0,0.2,1), left ${FS_DURATION}ms cubic-bezier(0.4,0,0.2,1), right ${FS_DURATION}ms cubic-bezier(0.4,0,0.2,1), bottom ${FS_DURATION}ms cubic-bezier(0.4,0,0.2,1), border-radius ${FS_DURATION}ms cubic-bezier(0.4,0,0.2,1)`
                      : undefined,
                  }
                : {
                    // Normal flow — original static styles
                    position: undefined,
                    borderRadius: '1rem',
                    border: '1px solid rgba(255,255,255,0.07)',
                    height: 640,
                    boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)',
                  }
              ),
            }}
          >
            <div className="px-6 h-12 border-b flex items-center justify-between flex-shrink-0"
              style={{ borderColor: 'rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}
            >
              <h2 className="text-[13px] font-semibold text-white/70 tracking-wide">Network</h2>
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-white/30">Drag to rotate · Shift+drag to pan · Click a node to inspect</span>
                <button
                  onClick={() => isFullscreen ? exitFullscreen() : enterFullscreen()}
                  className="text-white/40 hover:text-white/80 transition-colors flex-shrink-0"
                  title={isFullscreen ? 'Exit fullscreen (Esc)' : 'Fullscreen'}
                  disabled={fsPhase === 'expanding' || fsPhase === 'shrinking'}
                >
                  {isFullscreen
                    ? <RiFullscreenExitLine size={14} />
                    : <RiFullscreenLine size={14} />
                  }
                </button>
              </div>
            </div>
            <div className="flex-1 min-h-0">
              <NeuralNetViz
                className="w-full h-full"
                activeNodeIds={activeNodeIds}
                nodeHeat={nodeHeat}
                searchQuery={searchQuery}
                selectedNodeId={selectedNodeId}
                onNodeClick={handleNodeClick}
              />
            </div>
            <div className="px-5 py-2.5 flex items-center gap-4 flex-wrap border-t flex-shrink-0"
              style={{ borderColor: 'rgba(255,255,255,0.06)' }}
            >
              {LEGEND.map(({ color, label }) => (
                <div key={label} className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: color, boxShadow: `0 0 5px ${color}88` }}
                  />
                  <span className="text-[10px] text-gray-500">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* All 7 stat cards in one row */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {/* Job metrics */}
          {[
            { label: 'Active jobs',     value: metrics.activeJobs,                            sub: 'running now' },
            { label: 'Completed today', value: metrics.completedToday,                        sub: 'since midnight' },
            { label: 'Success rate',    value: `${metrics.successRate}%`,                     sub: `${metrics.failedToday} failed today` },
            { label: 'Active flows',    value: `${metrics.activeFlows}/${metrics.totalFlows}`, sub: 'flows enabled' },
          ].map(({ label, value, sub }) => (
            <div key={label} className="bg-surface rounded-xl border border-border-default px-4 py-3.5">
              <p className="text-[11px] text-text-tertiary mb-1">{label}</p>
              <p className="text-[22px] font-bold text-text-primary" style={{ letterSpacing: '-0.03em' }}>{value}</p>
              <p className="text-[11px] text-text-tertiary mt-0.5">{sub}</p>
            </div>
          ))}
          {/* Data source metrics */}
          {[
            { label: 'Contacts',          value: metrics.totalContacts,      sub: 'subcontractors & clients', node: 'in4' },
            { label: 'Doc requests',      value: metrics.pendingDocRequests, sub: 'awaiting submission',      node: 'in3' },
            { label: 'Team members',      value: metrics.totalTeamMembers,   sub: 'users & permissions',      node: 'in5' },
          ].map(({ label, value, sub, node }) => {
            const isActive = activeNodeIds.includes(node)
            return (
              <div
                key={label}
                className="bg-surface rounded-xl border border-border-default px-4 py-3.5 cursor-pointer hover:border-accent/40 transition-colors"
                onClick={() => setSelectedNodeId(prev => prev === node ? null : node)}
              >
                <p className="text-[11px] text-text-tertiary mb-1">{label}</p>
                <p className="text-[22px] font-bold text-text-primary" style={{ letterSpacing: '-0.03em' }}>{value}</p>
                <div className="flex items-center justify-between mt-0.5">
                  <p className="text-[11px] text-text-tertiary">{sub}</p>
                  {isActive && (
                    <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700">LIVE</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Integrations & derived insights */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4">

          {/* Connected integrations */}
          <div className="bg-surface rounded-xl border border-border-default p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[13px] font-semibold text-text-primary">Connected integrations</h3>
              <Link href="/settings/integrations" className="text-[11px] text-accent hover:underline">Manage →</Link>
            </div>
            <div className="space-y-2">
              {[
                { id: 'ig0', label: 'Gmail',      sub: `${metrics.emailsToday} emails received today`, connected: metrics.emailsToday > 0 },
                { id: 'ig1', label: 'Slack',      sub: 'Team messages & approval context',              connected: false },
                { id: 'ig2', label: 'Accounting', sub: `${metrics.totalInvoices} invoices synced`,      connected: metrics.totalInvoices > 0 },
              ].map(({ id, label, sub, connected }) => (
                <button key={id} onClick={() => setSelectedNodeId(prev => prev === id ? null : id)}
                  className="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-surface-sunken transition-colors text-left"
                >
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${connected ? 'bg-emerald-500' : 'bg-gray-300'}`}
                    style={connected ? { boxShadow: '0 0 8px rgba(16,185,129,0.6)' } : {}}
                  />
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${TYPE_COLOR.integration.text} ${TYPE_COLOR.integration.bg} ${TYPE_COLOR.integration.border}`}>
                    INTEGRATION
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-text-primary truncate">{label}</p>
                    <p className="text-[11px] text-text-tertiary truncate">{sub}</p>
                  </div>
                  <span className={`text-[10px] font-semibold ${connected ? 'text-emerald-600' : 'text-text-tertiary'}`}>
                    {connected ? 'Connected' : 'Not connected'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Derived signals */}
          <div className="bg-surface rounded-xl border border-border-default p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[13px] font-semibold text-text-primary">Derived signals</h3>
              <span className="text-[11px] text-text-tertiary">Computed from memory</span>
            </div>
            <div className="space-y-2">
              {[
                {
                  id: 'sg0', label: 'Payment reliability',
                  value: `${metrics.onTimeRate}% on-time`,
                  sub: metrics.overdueInvoices > 0 ? `${metrics.overdueInvoices} clients overdue` : 'No overdue invoices',
                  tone: metrics.onTimeRate >= 90 ? 'good' : metrics.onTimeRate >= 70 ? 'warn' : 'risk',
                },
                {
                  id: 'sg1', label: 'Client complexity',
                  value: `${metrics.totalContacts} profiles`,
                  sub: 'Locations, contacts & account tier tracked',
                  tone: 'good',
                },
                {
                  id: 'sg2', label: 'Trust score',
                  value: metrics.totalInvoices > 0 && metrics.totalContacts > 0 ? 'Computing' : 'Need data',
                  sub: 'Composite of payment & communication patterns',
                  tone: metrics.totalInvoices > 0 && metrics.totalContacts > 0 ? 'good' : 'warn',
                },
              ].map(({ id, label, value, sub, tone }) => {
                const toneBg = tone === 'good' ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : tone === 'warn' ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-red-50 text-red-700 border-red-200'
                return (
                  <button key={id} onClick={() => setSelectedNodeId(prev => prev === id ? null : id)}
                    className="w-full flex items-center gap-3 p-2.5 rounded-lg hover:bg-surface-sunken transition-colors text-left"
                  >
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${TYPE_COLOR.signal.text} ${TYPE_COLOR.signal.bg} ${TYPE_COLOR.signal.border}`}>
                      SIGNAL
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-text-primary truncate">{label}</p>
                      <p className="text-[11px] text-text-tertiary truncate">{sub}</p>
                    </div>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${toneBg}`}>
                      {value}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>


        {/* ── Seed Memory ──────────────────────────────────────────────────── */}
        <div className="mt-6 bg-surface rounded-xl border border-border-default overflow-hidden">

          {/* Header */}
          <div className="px-5 py-4 border-b border-border-subtle flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                <RiDatabase2Line size={15} className="text-accent" />
              </div>
              <div>
                <h3 className="text-[14px] font-semibold text-text-primary">Seed Memory</h3>
                <p className="text-[11px] text-text-tertiary mt-0.5">
                  Baseline facts you&apos;ve told Flowerk to remember — these prime the knowledge graph before learning begins.
                </p>
              </div>
            </div>
            <button
              onClick={() => { setShowAddForm(v => !v); setNewFact(''); setNewCategory('workflow_rule') }}
              className="btn-primary text-[12px] flex-shrink-0"
            >
              <RiAddLine size={13} />
              Add to memory
            </button>
          </div>

          {/* Category filter strip */}
          <div className="px-5 py-3 border-b border-border-subtle bg-surface-sunken flex items-center gap-1.5 flex-wrap">
            {SEED_FILTER_TABS.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setSeedFilter(key)}
                className={[
                  'px-3 py-1 rounded-lg text-[12px] font-medium transition-colors whitespace-nowrap',
                  seedFilter === key
                    ? 'bg-accent/10 text-accent'
                    : 'text-text-secondary hover:text-text-primary hover:bg-white',
                ].join(' ')}
              >
                {label}
                <span className="ml-1.5 text-[10px] text-text-tertiary tabular-nums">
                  {key === 'all'
                    ? seedEntries.length
                    : seedEntries.filter(e => e.category === key).length}
                </span>
              </button>
            ))}
          </div>

          {/* Inline add form */}
          {showAddForm && (
            <div className="px-5 py-4 border-b border-border-subtle bg-teal-50/50">
              <p className="text-[12px] font-semibold text-text-primary mb-3">
                Tell Flowerk something to always remember about your business
              </p>
              <textarea
                value={newFact}
                onChange={e => setNewFact(e.target.value)}
                placeholder="e.g. Payments from Maple Financial are always due on the 15th of the month…"
                rows={3}
                className="w-full px-3 py-2.5 rounded-xl border border-border-default bg-white text-[13px] text-text-primary placeholder-text-tertiary resize-none focus:outline-none focus:border-accent transition-colors"
              />
              <div className="mt-3 flex items-center gap-3 flex-wrap">
                <select
                  value={newCategory}
                  onChange={e => setNewCategory(e.target.value as SeedCategory)}
                  className="h-9 px-3 text-[12px] bg-white border border-border-default rounded-lg text-text-primary focus:outline-none focus:border-accent transition-colors"
                >
                  {(Object.entries(SEED_CATEGORY_CONFIG) as [SeedCategory, typeof SEED_CATEGORY_CONFIG[SeedCategory]][]).map(([key, cfg]) => (
                    <option key={key} value={key}>{cfg.label}</option>
                  ))}
                </select>
                <div className="flex items-center gap-2 ml-auto">
                  <button
                    onClick={() => { setShowAddForm(false); setNewFact('') }}
                    className="px-3 py-1.5 text-[12px] text-text-secondary hover:text-text-primary transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    disabled={!newFact.trim()}
                    onClick={() => {
                      if (!newFact.trim()) return
                      const entry: SeedEntry = {
                        id:         `sm-${Date.now()}`,
                        category:   newCategory,
                        content:    newFact.trim(),
                        confidence: 1.0,
                        status:     'active',
                        addedAt:    new Date().toISOString().slice(0, 10),
                      }
                      setSeedEntries(prev => [entry, ...prev])
                      setNewFact('')
                      setShowAddForm(false)
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent text-white text-[12px] font-semibold hover:brightness-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <RiSave3Line size={13} />
                    Save to memory
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Entry grid */}
          {(() => {
            const visible = seedFilter === 'all'
              ? seedEntries
              : seedEntries.filter(e => e.category === seedFilter)
            if (visible.length === 0) return (
              <div className="py-12 text-center px-8">
                <p className="text-[13px] font-medium text-text-primary mb-1">No entries yet</p>
                <p className="text-[12px] text-text-secondary">Add a fact in this category to prime the knowledge graph.</p>
              </div>
            )
            return (
              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {visible.map(entry => {
                  const cat  = SEED_CATEGORY_CONFIG[entry.category]
                  const stat = SEED_STATUS_CONFIG[entry.status]
                  return (
                    <div
                      key={entry.id}
                      className="bg-white border border-border-subtle rounded-xl p-4 flex flex-col gap-3 hover:border-accent/30 transition-colors group"
                    >
                      {/* Top row: category badge + status + delete */}
                      <div className="flex items-start justify-between gap-2">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${cat.color} ${cat.bg} ${cat.border}`}>
                          {cat.label}
                        </span>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${stat.color} ${stat.bg} ${stat.border}`}>
                            {stat.label}
                          </span>
                          <button
                            onClick={() => setSeedEntries(prev => prev.filter(e => e.id !== entry.id))}
                            className="opacity-0 group-hover:opacity-100 text-text-tertiary hover:text-red-500 transition-all"
                            aria-label="Remove"
                          >
                            <RiDeleteBinLine size={13} />
                          </button>
                        </div>
                      </div>

                      {/* Content */}
                      <p className="text-[13px] text-text-primary leading-relaxed flex-1">
                        {entry.content}
                      </p>

                      {/* Footer: confidence bar + date */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-[10px] text-text-tertiary font-medium">Confidence</p>
                          <p className="text-[10px] text-text-tertiary tabular-nums">
                            {Math.round(entry.confidence * 100)}% · Added {entry.addedAt}
                          </p>
                        </div>
                        <div className="h-1 rounded-full bg-border-default overflow-hidden">
                          <div
                            className="h-full rounded-full bg-accent transition-all"
                            style={{ width: `${entry.confidence * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )
          })()}
        </div>

      </div>
    </div>
  )
}
