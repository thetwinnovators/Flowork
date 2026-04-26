'use client'

import { RiInformationLine } from '@remixicon/react'
import { CARD_KINDS } from '@/lib/flows/schemas'
import type { Database } from '@/lib/supabase/types'

type FlowCardRow = Database['public']['Tables']['flow_cards']['Row']

interface FlowSummaryProps {
  cards: FlowCardRow[]
  flowName: string
}

export function FlowSummary({ cards, flowName }: FlowSummaryProps) {
  const trigger = cards.find((c) => c.type === 'trigger')
  const inputs = cards.filter((c) => c.type === 'input')
  const rules = cards.filter((c) => c.type === 'rule')
  const actions = cards.filter((c) => c.type === 'action')

  function label(card: FlowCardRow) {
    return CARD_KINDS[card.card_kind]?.label ?? card.card_kind
  }

  function buildSummary(): string {
    if (cards.length === 0) {
      return 'Add cards below to build your flow.'
    }

    const parts: string[] = []

    if (trigger) {
      parts.push(`When ${label(trigger)}`)
    }

    if (inputs.length > 0) {
      const inputLabels = inputs.map(label).join(' + ')
      parts.push(inputs.length === 1 ? `collect ${inputLabels}` : `collect ${inputLabels}`)
    }

    if (rules.length > 0) {
      const ruleLabels = rules.map(label).join(' + ')
      parts.push(`check ${ruleLabels}`)
    }

    if (actions.length > 0) {
      const actionLabels = actions.map(label).join(' + ')
      parts.push(`then ${actionLabels}`)
    }

    return parts.length > 0 ? parts.join(' → ') : 'Add cards below to define your flow.'
  }

  const summary = buildSummary()

  return (
    <div className="bg-white border border-gray-200 rounded-xl px-5 py-4 shadow-sm">
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className="flex-shrink-0 mt-0.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
            <RiInformationLine size={16} className="text-indigo-600" />
          </div>
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-sm font-semibold text-gray-900 truncate">{flowName}</h2>
            <span className="text-gray-300">·</span>
            <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">Flow Summary</span>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">{summary}</p>
        </div>

        {/* Card count chips */}
        {cards.length > 0 && (
          <div className="flex-shrink-0 flex items-center gap-1.5 flex-wrap justify-end">
            {trigger && (
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-600/20">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block" />
                Trigger
              </span>
            )}
            {inputs.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-gray-50 px-2 py-0.5 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-gray-400 inline-block" />
                {inputs.length} Input{inputs.length > 1 ? 's' : ''}
              </span>
            )}
            {rules.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />
                {rules.length} Rule{rules.length > 1 ? 's' : ''}
              </span>
            )}
            {actions.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
                {actions.length} Action{actions.length > 1 ? 's' : ''}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
