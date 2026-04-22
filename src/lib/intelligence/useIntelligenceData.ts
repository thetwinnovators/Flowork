'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface IntelligenceMetrics {
  activeJobs:         number
  completedToday:     number
  failedToday:        number
  activeFlows:        number
  totalFlows:         number
  successRate:        number
  hasAlerts:          boolean
  // Extended data-source metrics
  totalContacts:      number
  pendingDocRequests: number
  totalTeamMembers:   number
  // Derived intelligence signals
  totalInvoices:      number
  overdueInvoices:    number
  onTimeRate:         number   // 0–100
  emailsToday:        number
}

// ─── Demo fallback ────────────────────────────────────────────────────────────

const DEMO: IntelligenceMetrics = {
  activeJobs:         3,
  completedToday:     47,
  failedToday:        2,
  activeFlows:        8,
  totalFlows:         14,
  successRate:        97.2,
  hasAlerts:          false,
  totalContacts:      18,
  pendingDocRequests: 4,
  totalTeamMembers:   6,
  totalInvoices:      142,
  overdueInvoices:    9,
  onTimeRate:         86,
  emailsToday:        12,
}

// ─── Worker job type → visualization node mapping ─────────────────────────────
// Mirrors the job names in workers/index.ts (api_task, browser_task, preview)

const JOB_NODE_MAP: Record<string, string[]> = {
  api_task:     ['in0', 'in3', 'in4', 'ig0', 'ig1', 'ig2', 'ai0', 'ai1', 'ai2', 'mem', 'sg0', 'sg1', 'sg2'],
  browser_task: ['ru0', 'ru1', 'ou0', 'ou1', 'sg0', 'sg2'],
  preview:      ['in0', 'ai0', 'ru0', 'ru1', 'ru2', 'sg0', 'sg1', 'sg2'],
}

function jobTypeToNodes(jobType: string): string[] {
  return JOB_NODE_MAP[jobType] ?? ['ai0', 'ru0']
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useIntelligenceData() {
  const [metrics,       setMetrics]       = useState<IntelligenceMetrics>(DEMO)
  const [activeNodeIds, setActiveNodeIds] = useState<string[]>([])
  const [nodeHeat,      setNodeHeat]      = useState<Record<string, number>>({})
  const [isLive,        setIsLive]        = useState(false)
  const mountedRef = useRef(true)

  const refresh = useCallback(async () => {
    if (!mountedRef.current) return
    // In development, keep the rich demo data so the UI is fully populated
    if (process.env.NODE_ENV === 'development') return
    const supabase = createClient()

    const todayStart = new Date()
    todayStart.setHours(0, 0, 0, 0)
    const todayISO = todayStart.toISOString()

    try {
      const [activeRes, completedRes, failedRes, flowsRes, alertsRes, docRes, contactRes, usersRes, invoicesRes, overdueRes, inboundEmailRes] = await Promise.all([
        supabase.from('job_runs').select('id, job_type').eq('status', 'active'),
        supabase.from('job_runs').select('id', { count: 'exact', head: true })
          .eq('status', 'completed').gte('completed_at', todayISO),
        supabase.from('job_runs').select('id', { count: 'exact', head: true })
          .eq('status', 'failed').gte('created_at', todayISO),
        supabase.from('flows').select('id, status'),
        supabase.from('health_alerts').select('id', { count: 'exact', head: true })
          .eq('acknowledged', false),
        supabase.from('doc_collection_requests').select('id', { count: 'exact', head: true })
          .eq('status', 'open'),
        supabase.from('subcontractors').select('id', { count: 'exact', head: true }),
        supabase.from('users').select('id', { count: 'exact', head: true }),
        supabase.from('invoices').select('id', { count: 'exact', head: true }),
        supabase.from('invoices').select('id', { count: 'exact', head: true }).eq('status', 'overdue'),
        supabase.from('inbound_emails').select('id', { count: 'exact', head: true })
          .gte('received_at', todayISO),
      ])

      // Both primary queries failed → keep demo data
      if (activeRes.error && completedRes.error) return
      if (!mountedRef.current) return

      setIsLive(true)

      const completedCount = completedRes.count ?? 0
      const failedCount    = failedRes.count    ?? 0
      const total          = completedCount + failedCount
      const successRate    = total > 0 ? Math.round((completedCount / total) * 1000) / 10 : 100

      const flows       = (flowsRes.data ?? []) as Array<{ id: string; status: string }>
      const activeFlows = flows.filter(f => f.status === 'active').length

      const totalInvoices   = invoicesRes.count ?? 0
      const overdueInvoices = overdueRes.count  ?? 0
      const onTimeRate      = totalInvoices > 0
        ? Math.round(((totalInvoices - overdueInvoices) / totalInvoices) * 100)
        : 100

      setMetrics({
        activeJobs:         (activeRes.data ?? []).length,
        completedToday:     completedCount,
        failedToday:        failedCount,
        activeFlows,
        totalFlows:         flows.length,
        successRate,
        hasAlerts:          (alertsRes.count ?? 0) > 0,
        totalContacts:      contactRes.count      ?? 0,
        pendingDocRequests: docRes.count           ?? 0,
        totalTeamMembers:   usersRes.count         ?? 0,
        totalInvoices,
        overdueInvoices,
        onTimeRate,
        emailsToday:        inboundEmailRes.count  ?? 0,
      })

      // Derive which nodes are "hot" from live jobs
      const heatMap: Record<string, number> = {}
      const activeSet = new Set<string>()

      for (const job of (activeRes.data ?? []) as Array<{ id: string; job_type: string }>) {
        for (const id of jobTypeToNodes(job.job_type)) {
          activeSet.add(id)
          heatMap[id] = Math.min(1, (heatMap[id] ?? 0) + 0.3)
        }
      }

      // Memory node always participates when anything is running
      if (activeSet.size > 0) activeSet.add('mem')

      // Static warmth for persistent data-source nodes — lit whenever data exists
      if ((docRes.count     ?? 0) > 0) { heatMap['in3'] = Math.max(heatMap['in3'] ?? 0, 0.2); activeSet.add('in3') }
      if ((contactRes.count ?? 0) > 0) { heatMap['in4'] = Math.max(heatMap['in4'] ?? 0, 0.2); activeSet.add('in4') }
      if ((usersRes.count   ?? 0) > 0) { heatMap['in5'] = Math.max(heatMap['in5'] ?? 0, 0.2); activeSet.add('in5') }

      // Integration warmth — currently Gmail/Slack/QuickBooks are stubbed connections;
      // light Gmail when new inbound emails arrived today, Accounting when invoices exist,
      // Slack stays cool until real integration is wired.
      if ((inboundEmailRes.count ?? 0) > 0) { heatMap['ig0'] = Math.max(heatMap['ig0'] ?? 0, 0.3); activeSet.add('ig0') }
      if ((invoicesRes.count     ?? 0) > 0) { heatMap['ig2'] = Math.max(heatMap['ig2'] ?? 0, 0.3); activeSet.add('ig2') }

      // Derived signals — lit when the raw data they consume exists
      if ((invoicesRes.count ?? 0) > 0) {
        heatMap['sg0'] = Math.max(heatMap['sg0'] ?? 0, (overdueRes.count ?? 0) > 0 ? 0.55 : 0.25)
        activeSet.add('sg0')
      }
      if ((contactRes.count ?? 0) > 0) { heatMap['sg1'] = Math.max(heatMap['sg1'] ?? 0, 0.25); activeSet.add('sg1') }
      // Trust score composes both — warmer when both signals are available
      if ((invoicesRes.count ?? 0) > 0 && (contactRes.count ?? 0) > 0) {
        heatMap['sg2'] = Math.max(heatMap['sg2'] ?? 0, 0.35); activeSet.add('sg2')
      }

      setActiveNodeIds([...activeSet])
      setNodeHeat(heatMap)
    } catch {
      // silently keep demo data
    }
  }, [])

  useEffect(() => {
    mountedRef.current = true
    refresh()

    const supabase = createClient()
    const channel = supabase
      .channel('intelligence-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'job_runs' }, refresh)
      .subscribe()

    const poll = setInterval(refresh, 30_000)

    return () => {
      mountedRef.current = false
      clearInterval(poll)
      supabase.removeChannel(channel)
    }
  }, [refresh])

  return { metrics, activeNodeIds, nodeHeat, isLive }
}
