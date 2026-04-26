'use client'

import { useEffect, useRef } from 'react'

// ─── Types ────────────────────────────────────────────────────────────────────

type NodeType = 'input' | 'ai' | 'rule' | 'memory' | 'output' | 'integration' | 'signal' | 'entity' | 'attribute'

interface NetNode {
  id: string; label: string; type: NodeType
  bx: number; by: number; bz: number; phase: number
}
interface NetEdge { from: string; to: string }

interface Signal {
  id: number; fromId: string; toId: string
  progress: number; speed: number
  rgb: [number, number, number]
  bounced?: boolean   // fires an arrival-bounce exactly once
}

// Per-node spring state for the rubber-band bounce effect
interface Bounce { amp: number; vel: number }
interface Projected extends NetNode {
  sx: number; sy: number; depth: number; r: number
}

export interface Props {
  className?:     string
  activeNodeIds?: string[]
  nodeHeat?:      Record<string, number>
  searchQuery?:   string
  selectedNodeId?: string | null
  onNodeClick?:   (id: string | null) => void
  onNodeHover?:   (id: string | null) => void
}

// ─── Network topology ─────────────────────────────────────────────────────────

const NODES: NetNode[] = [
  { id: 'in0', label: 'Invoice',   type: 'input',  bx: -1.8, by: -0.65, bz:  0.20, phase: 0.0 },
  { id: 'in1', label: 'Email',     type: 'input',  bx: -1.8, by:  0.00, bz: -0.10, phase: 1.0 },
  { id: 'in2', label: 'Schedule',  type: 'input',  bx: -1.8, by:  0.65, bz:  0.30, phase: 2.0 },
  { id: 'ai0', label: 'Classify',  type: 'ai',     bx: -0.6, by: -0.75, bz:  0.40, phase: 0.5 },
  { id: 'ai1', label: 'Extract',   type: 'ai',     bx: -0.6, by:  0.05, bz: -0.30, phase: 1.5 },
  { id: 'ai2', label: 'Intent',    type: 'ai',     bx: -0.6, by:  0.80, bz:  0.20, phase: 2.5 },
  { id: 'ru0', label: 'Approve?',  type: 'rule',   bx:  0.55, by: -0.45, bz: -0.20, phase: 1.0 },
  { id: 'ru1', label: 'Amount',    type: 'rule',   bx:  0.55, by:  0.30, bz:  0.45, phase: 2.0 },
  { id: 'ru2', label: 'Route',     type: 'rule',   bx:  0.55, by:  0.95, bz: -0.10, phase: 0.0 },
  { id: 'mem', label: 'Memory',    type: 'memory', bx: -0.10, by: -1.30, bz:  0.60, phase: 3.0 },
  { id: 'ou0', label: 'Execute',   type: 'output', bx:  1.70, by: -0.25, bz:  0.10, phase: 0.3 },
  { id: 'ou1', label: 'Alert',     type: 'output', bx:  1.70, by:  0.55, bz: -0.10, phase: 1.3 },
  // Extended data-source inputs — sit one layer behind the primary inputs
  { id: 'in3', label: 'Documents', type: 'input',  bx: -2.10, by: -0.65, bz: -0.30, phase: 3.0 },
  { id: 'in4', label: 'Contacts',  type: 'input',  bx: -2.10, by:  0.20, bz:  0.30, phase: 1.8 },
  { id: 'in5', label: 'Employees', type: 'input',  bx: -2.10, by:  0.90, bz: -0.15, phase: 0.8 },
  // Third-party integrations — outer column feeding the AI layer
  { id: 'ig0', label: 'Gmail',      type: 'integration', bx: -2.75, by: -0.85, bz:  0.40, phase: 2.2 },
  { id: 'ig1', label: 'Slack',      type: 'integration', bx: -2.75, by:  0.00, bz: -0.45, phase: 0.9 },
  { id: 'ig2', label: 'Accounting', type: 'integration', bx: -2.75, by:  0.85, bz:  0.30, phase: 3.1 },
  // Derived signals / patterns — insight layer computed from Memory
  { id: 'sg0', label: 'Payment',    type: 'signal',      bx: -0.15, by:  1.65, bz:  0.30, phase: 0.6 },
  { id: 'sg1', label: 'Profile',    type: 'signal',      bx:  0.45, by:  1.85, bz: -0.20, phase: 1.8 },
  { id: 'sg2', label: 'Trust',      type: 'signal',      bx:  1.05, by:  1.55, bz:  0.15, phase: 2.6 },
  // ── Business entity objects ── sit above the AI/processing layer ──────────
  // They feed real-world data into inputs and connect to each other to reflect
  // how Clients own Projects, Staff work on Tasks, Vendors hold Contracts, etc.
  { id: 'ent_client',   label: 'Client',   type: 'entity',    bx:  0.30, by: -1.80, bz: -0.15, phase: 1.2 },
  { id: 'ent_project',  label: 'Project',  type: 'entity',    bx:  1.40, by: -1.65, bz:  0.30, phase: 2.4 },
  { id: 'ent_vendor',   label: 'Vendor',   type: 'entity',    bx: -0.80, by: -1.90, bz:  0.45, phase: 0.7 },
  { id: 'ent_contract', label: 'Contract', type: 'entity',    bx: -1.65, by: -1.70, bz: -0.20, phase: 3.1 },
  { id: 'ent_task',     label: 'Task',     type: 'entity',    bx:  2.10, by: -1.65, bz: -0.10, phase: 1.8 },
  { id: 'ent_staff',   label: 'Staff Mbr', type: 'entity',   bx:  0.85, by: -2.10, bz:  0.35, phase: 2.9 },
  // ── Attribute / metadata nodes ── enrich entity records ──────────────────
  // Properties like Location, Timezone, Rate, Status, and Due Date sit above
  // entity nodes and flow downward to enrich the records they belong to.
  { id: 'attr_loc',      label: 'Location',  type: 'attribute', bx: -0.50, by: -2.40, bz:  0.20, phase: 0.4 },
  { id: 'attr_tz',       label: 'Timezone',  type: 'attribute', bx:  0.65, by: -2.50, bz: -0.10, phase: 1.6 },
  { id: 'attr_rate',     label: 'Rate',      type: 'attribute', bx: -1.35, by: -2.30, bz:  0.50, phase: 2.8 },
  { id: 'attr_status',   label: 'Status',    type: 'attribute', bx:  1.55, by: -2.20, bz:  0.15, phase: 0.3 },
  { id: 'attr_due',      label: 'Due Date',  type: 'attribute', bx:  0.25, by: -2.70, bz: -0.30, phase: 3.5 },
  // Extended attribute nodes — contact details, scheduling, compliance, routing
  { id: 'attr_phone',    label: 'Phone',     type: 'attribute', bx: -2.20, by: -2.40, bz:  0.15, phase: 1.1 },
  { id: 'attr_email',    label: 'Email',     type: 'attribute', bx:  2.30, by: -2.30, bz: -0.20, phase: 2.3 },
  { id: 'attr_priority', label: 'Priority',  type: 'attribute', bx:  1.00, by: -2.60, bz:  0.40, phase: 0.9 },
  { id: 'attr_start',    label: 'Start Date',type: 'attribute', bx: -0.80, by: -2.80, bz:  0.25, phase: 3.2 },
  { id: 'attr_end',      label: 'End Date',  type: 'attribute', bx:  1.80, by: -2.60, bz:  0.10, phase: 1.7 },
  { id: 'attr_terms',    label: 'Pay Terms', type: 'attribute', bx: -1.80, by: -2.50, bz: -0.30, phase: 0.5 },
  { id: 'attr_tax_id',   label: 'Tax ID',    type: 'attribute', bx:  2.50, by: -2.10, bz:  0.30, phase: 2.7 },
  { id: 'attr_license',  label: 'License',   type: 'attribute', bx: -2.60, by: -2.20, bz:  0.40, phase: 1.4 },
  { id: 'attr_trade',    label: 'Trade',     type: 'attribute', bx: -0.10, by: -3.10, bz: -0.20, phase: 3.0 },
  { id: 'attr_comms',    label: 'Comms',     type: 'attribute', bx:  1.30, by: -3.00, bz:  0.35, phase: 0.2 },
]

const EDGES: NetEdge[] = [
  { from: 'in0', to: 'ai0' }, { from: 'in0', to: 'ai1' },
  { from: 'in1', to: 'ai1' }, { from: 'in1', to: 'ai2' },
  { from: 'in2', to: 'ai0' }, { from: 'in2', to: 'ai2' },
  { from: 'ai0', to: 'ru0' }, { from: 'ai0', to: 'ru1' },
  { from: 'ai1', to: 'ru0' }, { from: 'ai1', to: 'ru2' },
  { from: 'ai2', to: 'ru1' }, { from: 'ai2', to: 'ru2' },
  { from: 'mem', to: 'ai0' }, { from: 'mem', to: 'ai1' }, { from: 'mem', to: 'ru0' },
  { from: 'ru0', to: 'ou0' }, { from: 'ru1', to: 'ou0' },
  { from: 'ru2', to: 'ou1' }, { from: 'ru1', to: 'ou1' },
  // Extended inputs → AI / Rule nodes
  { from: 'in3', to: 'ai1' }, { from: 'in3', to: 'ai2' },
  { from: 'in4', to: 'ai0' }, { from: 'in4', to: 'ai2' },
  { from: 'in5', to: 'ru0' }, { from: 'in5', to: 'ru2' },
  // Integrations → AI
  { from: 'ig0', to: 'ai1' }, { from: 'ig0', to: 'ai2' }, // Gmail → Extract, Intent
  { from: 'ig1', to: 'ai0' }, { from: 'ig1', to: 'ai2' }, // Slack → Classify, Intent
  { from: 'ig2', to: 'ai1' }, { from: 'ig2', to: 'mem' }, // Accounting → Extract, Memory
  // Memory → derived signals
  { from: 'mem', to: 'sg0' }, { from: 'mem', to: 'sg1' }, { from: 'mem', to: 'sg2' },
  // Signals → rules (insights inform decisions)
  { from: 'sg0', to: 'ru1' }, // Payment pattern → Amount threshold
  { from: 'sg1', to: 'ru2' }, // Client profile → Route decision
  { from: 'sg2', to: 'ru0' }, // Trust score → Approval gate
  // ── Entity → processing pipeline ─────────────────────────────────────────
  { from: 'ent_client',   to: 'in0'          }, // Client generates invoices
  { from: 'ent_client',   to: 'in4'          }, // Client is a contact record
  { from: 'ent_client',   to: 'mem'          }, // Client history stored in memory
  { from: 'ent_vendor',   to: 'in0'          }, // Vendor sends invoices
  { from: 'ent_vendor',   to: 'in3'          }, // Vendor submits compliance docs
  { from: 'ent_contract', to: 'in3'          }, // Contract is a stored document
  { from: 'ent_contract', to: 'ru2'          }, // Contract terms govern routing
  { from: 'ent_project',  to: 'in2'          }, // Project drives schedule triggers
  { from: 'ent_task',     to: 'ru0'          }, // Task completion needs approval
  { from: 'ent_staff',   to: 'in5'           }, // Staff member is an employee record
  // ── Entity → entity (business relationships) ─────────────────────────────
  { from: 'ent_client',   to: 'ent_project'  }, // Client owns projects
  { from: 'ent_client',   to: 'ent_contract' }, // Client has contracts
  { from: 'ent_vendor',   to: 'ent_contract' }, // Vendor holds contracts
  { from: 'ent_project',  to: 'ent_task'     }, // Project contains tasks
  { from: 'ent_staff',   to: 'ent_project'   }, // Staff assigned to project
  { from: 'ent_staff',   to: 'ent_task'      }, // Staff works on tasks
  // ── Attribute → entity (metadata enriches records) ───────────────────────
  { from: 'attr_loc',      to: 'ent_client'    }, // Location on client record
  { from: 'attr_loc',      to: 'ent_vendor'    }, // Location on vendor record
  { from: 'attr_tz',       to: 'ent_client'    }, // Timezone for client
  { from: 'attr_tz',       to: 'ent_vendor'    }, // Timezone for vendor (global coordination)
  { from: 'attr_tz',       to: 'ent_staff'     }, // Timezone for staff member
  { from: 'attr_rate',     to: 'ent_vendor'    }, // Billing rate for vendor
  { from: 'attr_rate',     to: 'ent_staff'     }, // Hourly rate for staff
  { from: 'attr_status',   to: 'ent_project'   }, // Status on project record
  { from: 'attr_status',   to: 'ent_task'      }, // Status on task record
  { from: 'attr_due',      to: 'ent_project'   }, // Deadline on project
  { from: 'attr_due',      to: 'ent_task'      }, // Due date on task
  // Extended attribute → entity edges
  { from: 'attr_phone',    to: 'ent_client'    }, // Phone on client
  { from: 'attr_phone',    to: 'ent_vendor'    }, // Phone on vendor
  { from: 'attr_phone',    to: 'ent_staff'     }, // Phone on staff member
  { from: 'attr_email',    to: 'ent_client'    }, // Email address on client
  { from: 'attr_email',    to: 'ent_vendor'    }, // Email address on vendor
  { from: 'attr_email',    to: 'ent_staff'     }, // Email address on staff
  { from: 'attr_priority', to: 'ent_task'      }, // Priority on task
  { from: 'attr_priority', to: 'ent_project'   }, // Priority on project
  { from: 'attr_start',    to: 'ent_project'   }, // Start date on project
  { from: 'attr_start',    to: 'ent_contract'  }, // Start date on contract
  { from: 'attr_start',    to: 'ent_task'      }, // Start date on task
  { from: 'attr_end',      to: 'ent_project'   }, // End date on project
  { from: 'attr_end',      to: 'ent_contract'  }, // Expiry date on contract
  { from: 'attr_terms',    to: 'ent_client'    }, // Payment terms on client
  { from: 'attr_terms',    to: 'ent_contract'  }, // Payment terms in contract
  { from: 'attr_tax_id',   to: 'ent_client'    }, // Tax ID / EIN on client
  { from: 'attr_tax_id',   to: 'ent_vendor'    }, // Tax ID / EIN on vendor
  { from: 'attr_license',  to: 'ent_vendor'    }, // License # on vendor
  { from: 'attr_trade',    to: 'ent_vendor'    }, // Trade/specialty on vendor
  { from: 'attr_trade',    to: 'ent_staff'     }, // Specialty on staff member
  { from: 'attr_comms',    to: 'ent_client'    }, // Comms preference on client
  { from: 'attr_comms',    to: 'ent_vendor'    }, // Comms preference on vendor
]

export const NODE_DESC: Record<string, string> = {
  in0: 'Receives invoices, webhooks & documents for processing',
  in1: 'Monitors inboxes and triggers on matching emails',
  in2: 'Fires flows on schedule, daily, weekly, or custom',
  ai0: 'Classifies document type & intent via Claude API',
  ai1: 'Extracts structured fields from raw text',
  ai2: 'Infers routing intent from content & context',
  ru0: 'Evaluates approval rules and permission gates',
  ru1: 'Checks amounts against configured thresholds',
  ru2: 'Routes data to the correct downstream branch',
  mem: 'Stores vendor history, patterns & tenant context',
  ou0: 'Executes actions, form submissions, webhooks',
  ou1: 'Sends alerts when flows complete or need review',
  in3: 'Processes document collections, COI requests and form submissions',
  in4: 'Subcontractor and client records used for routing decisions',
  in5: 'Employees data feed — roles, permissions, and team structure that gate approval workflows (not the person record itself)',
  ig0: 'Gmail threads, full client conversation history and commitments',
  ig1: 'Slack channels, team approvals, discussions and decision context',
  ig2: 'QuickBooks & Stripe, payment status, reconciliation and invoicing',
  sg0: 'Payment reliability, on-time rate, days-to-pay, overdue risk per client',
  sg1: 'Client complexity, locations, contacts, account size and tier',
  sg2: 'Trust score, composite of payment and communication reliability',
  // Entity nodes
  ent_client:   'Business or individual that buys services — linked to invoices, projects, and contracts',
  ent_project:  'Active engagement with deliverables, timelines, assigned staff, and tracked tasks',
  ent_vendor:   'Supplier or sub-contractor — sends invoices, holds contracts, and submits compliance docs',
  ent_contract: 'Governing agreement — determines routing rules, approval gates, and rate terms',
  ent_task:     'Discrete unit of work inside a project — has assignee, status, and due date',
  ent_staff:    'Staff Member entity — the individual person record with rate, timezone, assigned projects, and tasks. Different from the Employees input node which is a permissions data feed.',
  // Attribute nodes
  attr_loc:      'Physical or mailing address — used for routing, tax jurisdiction, and service zones',
  attr_tz:       'Timezone — stored on clients, vendors, and staff members. Used to schedule notifications, reminders, and meeting requests in the correct local time for global coordination.',
  attr_rate:     'Billing or cost rate — used in invoice calculations and budget-threshold rules',
  attr_status:   'Lifecycle state — drives automation triggers, approval conditions, and alerts',
  attr_due:      'Deadline date — triggers reminders, escalations, and schedule-based automation flows',
  attr_phone:    'Phone number — stored on clients, vendors, and staff for SMS reminders, automated call triggers, and contact routing',
  attr_email:    'Email address — primary contact channel for clients, vendors, and staff. Drives email trigger rules and notification routing',
  attr_priority: 'Priority level — determines task urgency, scheduling order, and escalation thresholds in automation flows',
  attr_start:    'Start date — marks when a project, contract, or task begins. Used to trigger onboarding automations and deadline countdown flows',
  attr_end:      'End date / expiry — governs contract expiry reminders, project closeout workflows, and renewal automation triggers',
  attr_terms:    'Payment terms — defines invoice due-date logic, reminder schedules, and late-fee automation for clients and contracts',
  attr_tax_id:   'Tax ID / EIN — required for vendor payments, 1099 automation, and W-9 collection workflows',
  attr_license:  'License number — tracked on vendors and contractors for compliance checks, renewal reminders, and permit filings',
  attr_trade:    'Trade or specialty — categorizes vendors and staff by skill type for intelligent routing and assignment automation',
  attr_comms:    'Communications preference — email, SMS, or call. Controls which channel Flowerk uses when contacting clients or vendors',
}

export const NODE_CONNECTS: Record<string, string[]> = {
  in0: ['ai0','ai1'], in1: ['ai1','ai2'], in2: ['ai0','ai2'],
  in3: ['ai1','ai2'], in4: ['ai0','ai2'], in5: ['ru0','ru2'],
  ig0: ['ai1','ai2'], ig1: ['ai0','ai2'], ig2: ['ai1','mem'],
  ai0: ['ru0','ru1'], ai1: ['ru0','ru2'], ai2: ['ru1','ru2'],
  ru0: ['ou0'],       ru1: ['ou0','ou1'], ru2: ['ou1'],
  mem: ['ai0','ai1','ru0','sg0','sg1','sg2'],
  sg0: ['ru1'],       sg1: ['ru2'],       sg2: ['ru0'],
  ou0: [], ou1: [],
  // Entity nodes
  ent_client:   ['in0','in4','mem','ent_project','ent_contract'],
  ent_project:  ['in2','ent_task'],
  ent_vendor:   ['in0','in3','ent_contract'],
  ent_contract: ['in3','ru2'],
  ent_task:     ['ru0'],
  ent_staff:    ['in5','ent_project','ent_task'],
  // Attribute nodes
  attr_loc:      ['ent_client','ent_vendor'],
  attr_tz:       ['ent_client','ent_vendor','ent_staff'],
  attr_rate:     ['ent_vendor','ent_staff'],
  attr_status:   ['ent_project','ent_task'],
  attr_due:      ['ent_project','ent_task'],
  attr_phone:    ['ent_client','ent_vendor','ent_staff'],
  attr_email:    ['ent_client','ent_vendor','ent_staff'],
  attr_priority: ['ent_task','ent_project'],
  attr_start:    ['ent_project','ent_contract','ent_task'],
  attr_end:      ['ent_project','ent_contract'],
  attr_terms:    ['ent_client','ent_contract'],
  attr_tax_id:   ['ent_client','ent_vendor'],
  attr_license:  ['ent_vendor'],
  attr_trade:    ['ent_vendor','ent_staff'],
  attr_comms:    ['ent_client','ent_vendor'],
}

const RGB: Record<NodeType, [number, number, number]> = {
  input:       [ 59, 130, 246],  // blue
  ai:          [ 20, 184, 166],  // teal
  rule:        [245, 158,  11],  // amber
  memory:      [139,  92, 246],  // violet
  output:      [ 16, 185, 129],  // emerald
  integration: [  6, 182, 212],  // cyan — third-party data sources
  signal:      [236,  72, 153],  // pink — derived insights / patterns
  entity:      [249, 115,  22],  // orange — business objects (Client, Project, Vendor…)
  attribute:   [148, 163, 184],  // slate — metadata properties (Location, Timezone, Rate…)
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function rc(rgb: [number, number, number], a: number) {
  return `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${Math.max(0, Math.min(1, a)).toFixed(3)})`
}

function rrect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y);  ctx.quadraticCurveTo(x + w, y,     x + w, y + r)
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x,     y + h, x,     y + h - r)
  ctx.lineTo(x, y + r);     ctx.quadraticCurveTo(x,     y,     x + r, y)
  ctx.closePath()
}

// ─── Component ────────────────────────────────────────────────────────────────

export function NeuralNetViz({
  className, activeNodeIds = [], nodeHeat = {},
  searchQuery = '', selectedNodeId = null,
  onNodeClick, onNodeHover,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rafRef    = useRef(0)

  // ── Prop refs (sync each render, no effect re-run) ──────────────────────────
  const activeRef = useRef(activeNodeIds);   activeRef.current = activeNodeIds
  const heatRef   = useRef(nodeHeat);        heatRef.current   = nodeHeat
  const queryRef  = useRef(searchQuery);     queryRef.current  = searchQuery
  const selRef    = useRef(selectedNodeId);  selRef.current    = selectedNodeId
  const cbClick   = useRef(onNodeClick);     cbClick.current   = onNodeClick
  const cbHover   = useRef(onNodeHover);     cbHover.current   = onNodeHover

  // ── Animation state refs ────────────────────────────────────────────────────
  const rotYRef       = useRef(0)
  const rotXRef       = useRef(0.1)
  const focalZRef     = useRef(0)
  const prevTimeRef   = useRef(0)
  const autoRotRef    = useRef(true)
  const autoTimerRef  = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const isDragRef     = useRef(false)
  const didDragRef    = useRef(false)
  const lastPosRef    = useRef({ x: 0, y: 0 })
  const hovIdRef      = useRef<string | null>(null)
  const projRef       = useRef<Projected[]>([])
  const signalsRef    = useRef<Signal[]>([])
  const sigIdRef      = useRef(0)
  const prevActRef    = useRef<string[]>([])
  const lastSigRef    = useRef(0)
  const bounceRef     = useRef<Map<string, Bounce>>(new Map())
  const prevSelRef    = useRef<string | null>(null)
  // Rotation momentum (angular velocity) + cursor-speed bounce scheduling
  const rotYVelRef    = useRef(0)
  const rotXVelRef    = useRef(0)
  const lastMoveTimeRef = useRef(0)
  const lastKickTimeRef = useRef(0)
  const zoomRef       = useRef(1)  // scroll-wheel zoom factor (1 = default)
  const panXRef       = useRef(0)  // pan offsets in canvas-pixel space so we
  const panYRef       = useRef(0)  // can zoom toward the cursor location
  const isPanRef      = useRef(false) // true when current drag is a Shift+pan

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    const dpr = window.devicePixelRatio || 1

    function resize() {
      const r = canvas!.getBoundingClientRect()
      canvas!.width  = r.width  * dpr
      canvas!.height = r.height * dpr
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    // ── Hit test ──────────────────────────────────────────────────────────────
    // Build the visible-subgraph set on demand: when a node is selected, only
    // the selected node + direct neighbors are clickable.
    function visibleIds(): Set<string> | null {
      const s = selRef.current
      if (!s) return null
      const set = new Set<string>([s])
      for (const e of EDGES) {
        if (e.from === s) set.add(e.to)
        if (e.to === s)   set.add(e.from)
      }
      return set
    }

    function hitTest(mx: number, my: number): string | null {
      const allowed = visibleIds()
      let best: string | null = null, bd = Infinity
      for (const n of projRef.current) {
        if (allowed && !allowed.has(n.id)) continue
        const d = Math.hypot(mx - n.sx, my - n.sy)
        if (d < n.r * 3.2 && d < bd) { bd = d; best = n.id }
      }
      return best
    }

    // ── Mouse ────────────────────────────────────────────────────────────────
    function onDown(e: MouseEvent) {
      isDragRef.current  = true
      didDragRef.current = false
      isPanRef.current   = e.shiftKey   // Shift+drag → pan; plain drag → rotate
      lastPosRef.current = { x: e.clientX, y: e.clientY }
      // Fresh drag — reset rotation momentum so old spin doesn't compound
      rotYVelRef.current = 0
      rotXVelRef.current = 0
      lastMoveTimeRef.current = performance.now()
      if (autoTimerRef.current) clearTimeout(autoTimerRef.current)
      autoRotRef.current = false
      canvas!.style.cursor = isPanRef.current ? 'move' : 'grabbing'
    }

    function onMove(e: MouseEvent) {
      if (isDragRef.current) {
        const dx = e.clientX - lastPosRef.current.x
        const dy = e.clientY - lastPosRef.current.y
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) didDragRef.current = true

        if (isPanRef.current) {
          // ── Shift+drag: pan the viewport ─────────────────────────────────
          // dx/dy are CSS pixels; panX/Y live in canvas-pixel space → scale by dpr
          panXRef.current += dx * dpr
          panYRef.current += dy * dpr
        } else {
          // ── Plain drag: rotate the graph ──────────────────────────────────
          // Time since last move event — used for both velocity and kick rate-limit
          const now    = performance.now()
          const dtMove = Math.max(0.008, (now - lastMoveTimeRef.current) / 1000)
          lastMoveTimeRef.current = now

          // Immediate rotation for responsive feel
          rotYRef.current += dx * 0.007
          rotXRef.current  = Math.max(-0.55, Math.min(0.55, rotXRef.current + dy * 0.007))

          // Record angular velocity (rad/sec) so rotation continues after release
          rotYVelRef.current = Math.max(-9, Math.min(9, (dx * 0.007) / dtMove))
          rotXVelRef.current = Math.max(-9, Math.min(9, (dy * 0.007) / dtMove))

          // Fast cursor → kick random nodes with bounce impulses so the network
          // visibly "wobbles" in response to the energy of the drag.
          const pxSpeed = Math.hypot(dx, dy) / dtMove   // pixels per second
          if (pxSpeed > 120 && now - lastKickTimeRef.current > 70) {
            lastKickTimeRef.current = now
            const impulseBase = Math.min(0.7, (pxSpeed - 120) / 2400)
            for (const n of NODES) {
              if (Math.random() < 0.35) {
                kickBounce(n.id, impulseBase * (0.35 + Math.random() * 0.9))
              }
            }
          }
        }

        lastPosRef.current = { x: e.clientX, y: e.clientY }
      } else {
        const rect = canvas!.getBoundingClientRect()
        const hit  = hitTest((e.clientX - rect.left) * dpr, (e.clientY - rect.top) * dpr)
        if (hit !== hovIdRef.current) {
          hovIdRef.current = hit
          canvas!.style.cursor = hit ? 'pointer' : (e.shiftKey ? 'move' : 'grab')
          cbHover.current?.(hit)
        } else if (!hit) {
          // Update cursor live as Shift is pressed/released while hovering
          canvas!.style.cursor = e.shiftKey ? 'move' : 'grab'
        }
      }
    }

    function onUp(e: MouseEvent) {
      if (!didDragRef.current) {
        const rect = canvas!.getBoundingClientRect()
        cbClick.current?.(hitTest((e.clientX - rect.left) * dpr, (e.clientY - rect.top) * dpr))
      }
      isDragRef.current = false
      canvas!.style.cursor = 'grab'
      if (autoTimerRef.current) clearTimeout(autoTimerRef.current)
      autoTimerRef.current = setTimeout(() => { autoRotRef.current = true }, 2500)
    }

    function onLeave() {
      isDragRef.current = false
      if (hovIdRef.current) { hovIdRef.current = null; cbHover.current?.(null) }
      canvas!.style.cursor = 'grab'
    }

    // ── Scroll wheel → zoom (toward cursor) ──────────────────────────────────
    function onWheel(e: WheelEvent) {
      e.preventDefault()
      // Exponential zoom — smooth & symmetric across zoom-in and zoom-out
      const oldZoom  = zoomRef.current
      const newZoom  = Math.max(0.35, Math.min(3.0, oldZoom * Math.exp(-e.deltaY * 0.0015)))
      const applied  = newZoom / oldZoom  // actual factor after clamping
      if (applied === 1) return           // already at a limit
      zoomRef.current = newZoom

      // Mouse position relative to canvas center (in canvas-pixel space)
      const rect = canvas!.getBoundingClientRect()
      const mx   = (e.clientX - rect.left) * dpr
      const my   = (e.clientY - rect.top ) * dpr
      const cx   = canvas!.width  / 2
      const cy   = canvas!.height / 2

      // Adjust pan so the world point under the cursor stays under the cursor.
      // Derivation: after zoom, persp scales by `applied`; to keep the screen
      // point (mx,my) fixed, new_pan = (mx-cx)(1 - applied) + old_pan * applied
      panXRef.current = (mx - cx) * (1 - applied) + panXRef.current * applied
      panYRef.current = (my - cy) * (1 - applied) + panYRef.current * applied
    }

    canvas.addEventListener('mousedown', onDown)
    canvas.addEventListener('mousemove', onMove)
    canvas.addEventListener('mouseup',   onUp)
    canvas.addEventListener('mouseleave', onLeave)
    canvas.addEventListener('wheel',     onWheel, { passive: false })
    canvas.style.cursor = 'grab'

    // ── Signal spawner ────────────────────────────────────────────────────────
    function spawnSignal(fromId: string, toId: string) {
      const src = NODES.find(n => n.id === fromId)!
      signalsRef.current.push({
        id: sigIdRef.current++, fromId, toId,
        progress: 0,
        speed: 2.5 + Math.random() * 1.0,
        rgb: RGB[src.type],
      })
    }

    // ── Rubber-band bounce helpers ────────────────────────────────────────────
    // Each node is modeled as a mass-spring. An impulse gives its velocity a
    // kick; each frame we integrate spring force + damping to oscillate back
    // to rest — producing a visible "stretchy" bounce.
    function getBounce(id: string): Bounce {
      let b = bounceRef.current.get(id)
      if (!b) { b = { amp: 0, vel: 0 }; bounceRef.current.set(id, b) }
      return b
    }
    function kickBounce(id: string, impulse: number) {
      getBounce(id).vel += impulse
    }
    function updateBouncePhysics(dt: number) {
      const k = 80       // spring stiffness — higher = snappier
      const cExp = 7     // damping coefficient (exponential decay rate)
      const damp = Math.exp(-cExp * dt)
      for (const b of bounceRef.current.values()) {
        // Spring acceleration pulls amplitude back toward 0
        b.vel += -k * b.amp * dt
        // Damping: friction-style decay
        b.vel *= damp
        // Integrate position
        b.amp += b.vel * dt
        // Clamp to avoid runaway values
        if (b.amp >  0.9)  { b.amp =  0.9;  if (b.vel > 0) b.vel = 0 }
        if (b.amp < -0.55) { b.amp = -0.55; if (b.vel < 0) b.vel = 0 }
      }
    }

    // ── Render loop ───────────────────────────────────────────────────────────
    function frame(ms: number) {
      const dt = Math.min(0.05, (ms - prevTimeRef.current) / 1000)
      prevTimeRef.current = ms
      const t = ms / 1000

      // ── Bounce triggers ────────────────────────────────────────────────────
      // Selection change → hard kick on new selection, soft kick on neighbors
      if (selRef.current !== prevSelRef.current) {
        const ns = selRef.current
        if (ns) {
          kickBounce(ns, 2.8)
          for (const e of EDGES) {
            if (e.from === ns) kickBounce(e.to,   0.9)
            if (e.to === ns)   kickBounce(e.from, 0.9)
          }
        }
        prevSelRef.current = ns
      }
      // Signal arrivals → hard impact bounce on the target node. Also fire a
      // tiny recoil on the source so the rubber-band feels two-sided, like
      // the string whipping as the signal snaps through.
      for (const s of signalsRef.current) {
        if (!s.bounced && s.progress >= 0.92) {
          kickBounce(s.toId,   5.0)     // big hit on impact
          kickBounce(s.fromId, 0.4)     // subtle recoil at the source
          s.bounced = true
        }
      }
      updateBouncePhysics(dt)

      const W = canvas!.width, H = canvas!.height
      const cx = W / 2, cy = H / 2
      const unit = Math.min(W, H) * 0.195 * zoomRef.current
      const camD = 5

      ctx.clearRect(0, 0, W, H)

      // Rotation momentum: after release, angular velocity persists and decays
      // exponentially — the network spins on briefly like a pushed globe.
      // Auto-rotate only takes over once momentum has settled.
      if (!isDragRef.current) {
        const hasMomentum =
          Math.abs(rotYVelRef.current) > 0.02 || Math.abs(rotXVelRef.current) > 0.02
        if (hasMomentum) {
          rotYRef.current += rotYVelRef.current * dt
          rotXRef.current  = Math.max(-0.55, Math.min(0.55,
            rotXRef.current + rotXVelRef.current * dt))
          const decay = Math.exp(-3.5 * dt)
          rotYVelRef.current *= decay
          rotXVelRef.current *= decay

          // Residual wobble: while spin is fast, keep bumping a few nodes so
          // the network visibly jiggles from its own inertia until it settles.
          const rotMag = Math.abs(rotYVelRef.current) + Math.abs(rotXVelRef.current)
          if (rotMag > 0.6 && Math.random() < 0.12) {
            const n = NODES[Math.floor(Math.random() * NODES.length)]
            kickBounce(n.id, 0.35 * Math.min(1, rotMag / 4))
          }
        } else if (autoRotRef.current) {
          rotYRef.current += dt * 0.07
        }
      }

      const cosY = Math.cos(rotYRef.current), sinY = Math.sin(rotYRef.current)
      const cosX = Math.cos(rotXRef.current), sinX = Math.sin(rotXRef.current)

      // Focal plane: drift toward hovered depth, else slow sine
      const hov = hovIdRef.current
      let targetFZ = Math.sin(t * 0.06) * 0.30
      if (hov) {
        const hn = projRef.current.find(n => n.id === hov)
        if (hn) targetFZ = hn.depth
      }
      focalZRef.current += (targetFZ - focalZRef.current) * 0.055

      // Project nodes (with rubber-band bounce baked in — so edges stretch too)
      const pts: Projected[] = NODES.map(n => {
        const fy = Math.sin(t * 0.55 + n.phase) * 0.055
        let x = n.bx, y = n.by + fy, z = n.bz
        const nx = x*cosY + z*sinY; const nz = -x*sinY + z*cosY; x = nx; z = nz
        const ny = y*cosX - z*sinX; const nz2= y*sinX + z*cosX;  y = ny; z = nz2
        const persp = (camD * unit) / (camD + z)
        const df    = Math.max(0.65, 1 + z * 0.13)
        let sx = cx + x*persp + panXRef.current
        let sy = cy + y*persp + panYRef.current
        let r  = 7.5 * dpr * df

        // Apply bounce: scale radius + displace outward along the radial
        // direction from screen center, so edges to this node visibly
        // stretch and snap as the spring oscillates.
        const bAmp = getBounce(n.id).amp
        if (bAmp !== 0) {
          r *= 1 + bAmp * 0.45
          const dxc = sx - cx
          const dyc = sy - cy
          sx += dxc * bAmp * 0.12
          sy += dyc * bAmp * 0.12
        }

        return { ...n, sx, sy, depth: z, r }
      })
      projRef.current = pts

      const byId: Record<string, Projected> = {}
      for (const p of pts) byId[p.id] = p

      // Detect new active nodes → spawn signals
      const curActive = activeRef.current
      const prevSet   = new Set(prevActRef.current)
      for (const id of curActive) {
        if (!prevSet.has(id)) {
          for (const e of EDGES) if (e.from === id) spawnSignal(e.from, e.to)
        }
      }
      prevActRef.current = [...curActive]

      // Periodic ambient signals
      if (t - lastSigRef.current > 0.9 && signalsRef.current.length < 18) {
        lastSigRef.current = t
        const e = EDGES[Math.floor(Math.random() * EDGES.length)]
        spawnSignal(e.from, e.to)
      }

      // Search match
      const q = queryRef.current.trim().toLowerCase()
      function match(n: Projected) {
        return !q || n.label.toLowerCase().includes(q) || n.type.toLowerCase().includes(q)
      }

      // Selection neighborhood — when a node is selected, emphasize it and its
      // direct neighbors, fade everything else.
      const sel = selRef.current
      const neighbors = new Set<string>()
      if (sel) {
        neighbors.add(sel)
        for (const e of EDGES) {
          if (e.from === sel) neighbors.add(e.to)
          if (e.to === sel)   neighbors.add(e.from)
        }
      }
      // When a node is selected, non-neighbor nodes/edges desaturate to a
      // muted dark-grey at 50% opacity — visible but visually de-emphasized.
      const isDimmed   = (id: string) => !!(sel && !neighbors.has(id))
      const selNodeDim = (id: string) => (isDimmed(id) ? 0.5 : 1)
      const selEdgeDim = (fromId: string, toId: string) =>
        sel ? (fromId === sel || toId === sel ? 1 : 0.5) : 1
      // Dark grey color used for dimmed nodes/edges (replaces their type color)
      const MUTED_RGB: [number, number, number] = [80, 84, 96]
      const rgbFor = (id: string, type: NodeType): [number, number, number] =>
        isDimmed(id) ? MUTED_RGB : RGB[type]

      // ── Group signals by edge for elastic-wave rendering ──────────────────
      const sigsByEdge = new Map<string, Signal[]>()
      for (const sig of signalsRef.current) {
        const key = `${sig.fromId}->${sig.toId}`
        const list = sigsByEdge.get(key)
        if (list) list.push(sig); else sigsByEdge.set(key, [sig])
      }

      // Strong, obvious elastic displacement — wide gaussian envelope + low-
      // frequency sine (slower, chunkier wiggle) + secondary harmonic for
      // organic feel. Amplitude is ~2× the earlier version so it really pops.
      function elasticAmp(u: number, sigs: Signal[]): number {
        if (!sigs.length) return 0
        let amp = 0
        for (const s of sigs) {
          const d   = u - s.progress
          const env = Math.exp(-(d * d) / 0.045)            // σ ≈ 0.21 — wide
          const w1  = Math.sin(u * 18 + t * 9)              // primary slow wave
          const w2  = Math.sin(u * 7.5 + t * 4.5) * 0.55    // low-frequency bow
          amp += env * (w1 + w2)
        }
        return amp * 24 * dpr     // peak ~37px total — clearly visible
      }

      // ── Draw edges ────────────────────────────────────────────────────────
      for (const e of EDGES) {
        const a = byId[e.from], b = byId[e.to]
        if (!a || !b) continue
        const edgeActive    = curActive.includes(a.id) || curActive.includes(b.id)
        const edgeConnected = sel && (a.id === sel || b.id === sel)
        const baseA  = Math.max(0.18, Math.min(0.48, 0.30 + (a.depth+b.depth)/2 * 0.04))
        const dimA   = q && !match(a) && !match(b) ? 0.18 : 1.0
        const selA   = selEdgeDim(a.id, b.id)
        const boost  = edgeActive ? 1.9 : edgeConnected ? 1.8 : 1.0

        const g = ctx.createLinearGradient(a.sx, a.sy, b.sx, b.sy)
        g.addColorStop(0, rc(rgbFor(a.id, a.type), baseA * boost * dimA * selA))
        g.addColorStop(1, rc(rgbFor(b.id, b.type), baseA * boost * dimA * selA))
        ctx.strokeStyle = g

        const sigs = sigsByEdge.get(`${e.from}->${e.to}`)
        if (sigs && sigs.length > 0) {
          // Elastic wave — sample the edge as a smooth polyline. Thicker
          // stroke on wavy edges so the effect really reads.
          ctx.lineWidth = 2.2 * dpr
          const dx = b.sx - a.sx, dy = b.sy - a.sy
          const len = Math.hypot(dx, dy) || 1
          const perpX = -dy / len, perpY = dx / len
          const N = 32
          ctx.beginPath()
          for (let i = 0; i <= N; i++) {
            const u = i / N
            const amp = elasticAmp(u, sigs)
            const px = a.sx + dx * u + perpX * amp
            const py = a.sy + dy * u + perpY * amp
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py)
          }
          ctx.stroke()
        } else {
          ctx.lineWidth = (edgeActive || edgeConnected ? 1.6 : 1.1) * dpr
          ctx.beginPath(); ctx.moveTo(a.sx, a.sy); ctx.lineTo(b.sx, b.sy)
          ctx.stroke()
        }
      }

      // ── Draw signals ──────────────────────────────────────────────────────
      signalsRef.current = signalsRef.current.filter(s => s.progress < 1)
      for (const sig of signalsRef.current) {
        sig.progress += dt * sig.speed
        const a = byId[sig.fromId], b = byId[sig.toId]
        if (!a || !b) continue
        const p  = Math.min(1, sig.progress)

        // Particle rides the elastic wave — same perpendicular offset the
        // edge polyline uses, so the dot sits on the deforming line.
        const dx = b.sx - a.sx, dy = b.sy - a.sy
        const len = Math.hypot(dx, dy) || 1
        const perpX = -dy / len, perpY = dx / len
        const sigsHere = sigsByEdge.get(`${sig.fromId}->${sig.toId}`) ?? [sig]
        const amp = elasticAmp(p, sigsHere)
        const sx = a.sx + dx * p + perpX * amp
        const sy = a.sy + dy * p + perpY * amp

        const fade = p < 0.12 ? p/0.12 : p > 0.82 ? (1-p)/0.18 : 1
        const sigSel = selEdgeDim(sig.fromId, sig.toId)

        const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, 5*dpr)
        sg.addColorStop(0,   rc([255,255,255], 0.92 * fade * sigSel))
        sg.addColorStop(0.4, rc(sig.rgb,       0.6  * fade * sigSel))
        sg.addColorStop(1,   rc(sig.rgb,       0))
        ctx.beginPath(); ctx.arc(sx, sy, 5*dpr, 0, Math.PI*2)
        ctx.fillStyle = sg; ctx.fill()
      }

      // ── Draw nodes (back→front) ───────────────────────────────────────────
      const sorted = [...pts].sort((a, b) => a.depth - b.depth)

      for (const node of sorted) {
        const rgb  = rgbFor(node.id, node.type)
        const { r, depth, sx, sy } = node   // r & sx/sy already include bounce
        const isActive   = curActive.includes(node.id)
        const heat       = heatRef.current[node.id] ?? 0
        const isHov      = hovIdRef.current === node.id
        const isSel      = selRef.current   === node.id
        const matchAlpha = q ? (match(node) ? 1 : 0.12) : 1
        const selAlpha   = selNodeDim(node.id)
        const pulse      = 0.75 + 0.25 * Math.sin(t * (isActive ? 2.8 : 0.9) + node.phase)

        // DOF: blur based on distance from focal plane
        const dof       = Math.abs(depth - focalZRef.current)
        const blurPx    = Math.min(4.0, dof * 3.0) * dpr
        const bokeh     = 1 + dof * 0.75             // glow enlarges when blurred = bokeh
        const dofAlpha  = Math.max(0.28, 1 - dof * 0.38)
        const finalA    = dofAlpha * matchAlpha * selAlpha

        // Outer glow / bokeh halo
        ctx.save()
        if (blurPx > 0.5) ctx.filter = `blur(${blurPx}px)`
        const haloR = r * (3.0 + bokeh) * (isActive ? 1.5 : 1) * (isHov ? 1.25 : 1)
        const gh = ctx.createRadialGradient(sx, sy, r*0.3, sx, sy, haloR)
        gh.addColorStop(0,    rc(rgb, (isActive ? 0.55 : 0.28) * pulse * finalA))
        gh.addColorStop(0.45, rc(rgb, (isActive ? 0.18 : 0.08) * pulse * finalA))
        gh.addColorStop(1,    rc(rgb, 0))
        ctx.beginPath(); ctx.arc(sx, sy, haloR, 0, Math.PI*2)
        ctx.fillStyle = gh; ctx.fill()
        ctx.restore()

        // Core sphere with specular highlight
        ctx.save()
        if (blurPx > 0.9) ctx.filter = `blur(${blurPx * 0.32}px)`
        const gs = ctx.createRadialGradient(sx - r*0.3, sy - r*0.35, 0, sx, sy, r)
        gs.addColorStop(0,    rc([255,255,255], 0.95 * finalA))
        gs.addColorStop(0.30, rc(rgb, (0.90 + heat*0.10) * finalA))
        gs.addColorStop(1,    rc(rgb, 0.55 * finalA))
        ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI*2)
        ctx.fillStyle = gs; ctx.fill()
        ctx.restore()

        // Selection ring
        if (isSel) {
          ctx.beginPath(); ctx.arc(sx, sy, r + 5*dpr, 0, Math.PI*2)
          ctx.strokeStyle = rc(rgb, 0.85); ctx.lineWidth = 2.5*dpr; ctx.stroke()
          // Outer pulse ring
          const pr = r + 8*dpr + Math.sin(t*3) * 3*dpr
          ctx.beginPath(); ctx.arc(sx, sy, pr, 0, Math.PI*2)
          ctx.strokeStyle = rc(rgb, 0.3 * (0.5 + 0.5*Math.sin(t*3)))
          ctx.lineWidth = 1.5*dpr; ctx.stroke()
        }

        // Hover ring
        if (isHov && !isSel) {
          ctx.beginPath(); ctx.arc(sx, sy, r + 3.5*dpr, 0, Math.PI*2)
          ctx.strokeStyle = rc([255,255,255], 0.45); ctx.lineWidth = 1.5*dpr; ctx.stroke()
        }

        // Label
        const df = Math.max(0.65, 1 + depth * 0.13)
        const fs = Math.max(8, 9 * df) * dpr
        ctx.font      = `500 ${fs}px Inter, system-ui, sans-serif`
        ctx.fillStyle = rc(rgb, 0.85 * finalA)
        ctx.textAlign = 'center'
        ctx.fillText(node.label, sx, sy + r + fs * 1.35)
      }

      // ── Hovered node tooltip ──────────────────────────────────────────────
      if (hov && !selRef.current) {
        const node = pts.find(n => n.id === hov)
        if (node) {
          const rgb     = RGB[node.type]
          const typeStr = node.type.charAt(0).toUpperCase() + node.type.slice(1)
          const desc    = NODE_DESC[node.id] ?? ''
          const pad     = 10 * dpr
          const bw      = 230 * dpr
          const lineH   = 12 * dpr

          // Wrap description to fit available inner width
          ctx.font = `400 ${9*dpr}px Inter, sans-serif`
          const maxTextW = bw - pad * 2
          const words    = desc.split(' ')
          const lines: string[] = []
          let cur = ''
          for (const w of words) {
            const test = cur ? `${cur} ${w}` : w
            if (ctx.measureText(test).width > maxTextW && cur) {
              lines.push(cur); cur = w
            } else {
              cur = test
            }
          }
          if (cur) lines.push(cur)

          const headerH = pad + 14*dpr + 8*dpr   // top pad + chip height + gap
          const bh      = headerH + lines.length * lineH + pad

          let tx = node.sx + node.r + 10*dpr
          let ty = node.sy - bh/2
          if (tx + bw > W - 10*dpr) tx = node.sx - node.r - bw - 10*dpr
          ty = Math.max(10*dpr, Math.min(H - bh - 10*dpr, ty))

          // Box
          rrect(ctx, tx, ty, bw, bh, 8*dpr)
          ctx.fillStyle = 'rgba(6,8,18,0.90)'; ctx.fill()
          ctx.strokeStyle = rc(rgb, 0.4); ctx.lineWidth = dpr; ctx.stroke()

          // Type chip
          rrect(ctx, tx+pad, ty+pad, 52*dpr, 14*dpr, 4*dpr)
          ctx.fillStyle = rc(rgb, 0.20); ctx.fill()
          ctx.font = `700 ${9*dpr}px Inter, sans-serif`; ctx.fillStyle = rc(rgb, 1)
          ctx.textAlign = 'left'
          ctx.fillText(typeStr.toUpperCase(), tx+pad+6*dpr, ty+pad+10*dpr)

          // Name
          ctx.font = `600 ${11*dpr}px Inter, sans-serif`
          ctx.fillStyle = rc([255,255,255], 0.95)
          ctx.fillText(node.label, tx+pad+58*dpr, ty+pad+10*dpr)

          // Description — wrapped
          ctx.font = `400 ${9*dpr}px Inter, sans-serif`
          ctx.fillStyle = rc([170,190,220], 0.80)
          for (let i = 0; i < lines.length; i++) {
            ctx.fillText(lines[i], tx+pad, ty + headerH + lineH * (i + 0.8))
          }
        }
      }

      rafRef.current = requestAnimationFrame(frame)
    }

    rafRef.current = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(rafRef.current)
      ro.disconnect()
      canvas.removeEventListener('mousedown',  onDown)
      canvas.removeEventListener('mousemove',  onMove)
      canvas.removeEventListener('mouseup',    onUp)
      canvas.removeEventListener('mouseleave', onLeave)
      canvas.removeEventListener('wheel',      onWheel)
      if (autoTimerRef.current) clearTimeout(autoTimerRef.current)
    }
  }, []) // intentionally empty — all live state read via refs

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ width: '100%', height: '100%' }}
    />
  )
}
