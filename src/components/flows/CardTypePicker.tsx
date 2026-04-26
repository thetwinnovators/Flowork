'use client'

import { useEffect, useRef } from 'react'
import {
  RiTimeLine,
  RiMailLine,
  RiLinksLine,
  RiPlayLine,
  RiUploadCloud2Line,
  RiCodeLine,
  RiFilterLine,
  RiSendPlaneLine,
  RiGlobalLine,
  RiFileTextLine,
  RiFlashlightLine,
  RiReceiptLine,
  RiCloseLine,
} from '@remixicon/react'
import { CARD_KINDS } from '@/lib/flows/schemas'
import type { CardType } from '@/lib/flows/schemas'

interface CardTypePickerProps {
  onSelect: (cardKind: string, type: CardType) => void
  onClose: () => void
}

// Group order
const GROUP_ORDER: CardType[] = ['trigger', 'input', 'rule', 'action']

const GROUP_META: Record<CardType, { label: string; color: string; bg: string; dot: string }> = {
  trigger: { label: 'Triggers', color: 'text-blue-700', bg: 'bg-blue-50', dot: 'bg-blue-500' },
  input: { label: 'Inputs', color: 'text-gray-600', bg: 'bg-gray-50', dot: 'bg-gray-400' },
  rule: { label: 'Rules', color: 'text-amber-700', bg: 'bg-amber-50', dot: 'bg-amber-500' },
  action: { label: 'Actions', color: 'text-green-700', bg: 'bg-green-50', dot: 'bg-green-500' },
}

function CardKindIcon({ icon, type }: { icon: string; type: CardType }) {
  const colorMap: Record<CardType, string> = {
    trigger: 'text-blue-600',
    input: 'text-gray-500',
    rule: 'text-amber-600',
    action: 'text-green-600',
  }
  const color = colorMap[type]

  const icons: Record<string, React.ReactNode> = {
    clock: <RiTimeLine size={20} />,
    mail: <RiMailLine size={20} />,
    webhook: <RiLinksLine size={20} />,
    play: <RiPlayLine size={20} />,
    upload: <RiUploadCloud2Line size={20} />,
    api: <RiCodeLine size={20} />,
    filter: <RiFilterLine size={20} />,
    send: <RiSendPlaneLine size={20} />,
    globe: <RiGlobalLine size={20} />,
    'file-text': <RiFileTextLine size={20} />,
    zap: <RiFlashlightLine size={20} />,
    receipt: <RiReceiptLine size={20} />,
  }

  return (
    <span className={color}>
      {icons[icon] ?? <RiTimeLine size={20} />}
    </span>
  )
}

export function CardTypePicker({ onSelect, onClose }: CardTypePickerProps) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  // Close on Escape
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  // Group entries by type
  const groups = GROUP_ORDER.map((type) => {
    const entries = Object.entries(CARD_KINDS).filter(([, def]) => def.type === type)
    return { type, entries }
  }).filter((g) => g.entries.length > 0)

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      aria-modal="true"
      role="dialog"
      aria-label="Pick a card type"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        ref={panelRef}
        className="relative z-10 w-full max-w-2xl max-h-[80vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <h2 className="text-base font-semibold text-gray-900">Add a card</h2>
            <p className="text-sm text-gray-500 mt-0.5">Choose a card type to add to your flow</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            aria-label="Close"
          >
            <RiCloseLine size={16} />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-6">
          {groups.map(({ type, entries }) => {
            const meta = GROUP_META[type]
            return (
              <div key={type}>
                {/* Group header */}
                <div className="flex items-center gap-2 mb-3">
                  <span className={`inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest ${meta.color}`}>
                    <span className={`w-2 h-2 rounded-full ${meta.dot}`} />
                    {meta.label}
                  </span>
                  <div className="flex-1 h-px bg-gray-100" />
                </div>

                {/* Options grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {entries.map(([kindKey, def]) => (
                    <button
                      key={kindKey}
                      type="button"
                      onClick={() => {
                        onSelect(kindKey, def.type as CardType)
                        onClose()
                      }}
                      className={`group flex items-start gap-3 rounded-xl border border-gray-200 bg-white p-4 text-left transition-all hover:border-gray-300 hover:shadow-sm hover:${meta.bg} focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500`}
                    >
                      <div className={`mt-0.5 flex-shrink-0 w-9 h-9 rounded-lg ${meta.bg} flex items-center justify-center`}>
                        <CardKindIcon icon={def.icon} type={def.type as CardType} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 group-hover:text-gray-900">
                          {def.label}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                          {def.description}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
