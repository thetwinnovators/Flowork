'use client'

import { useEffect, useRef } from 'react'
import { RiCloseLine } from '@remixicon/react'
import { SENTENCE_MAP, CARD_KIND_LABELS, CARD_KIND_GROUPS } from './sentenceMap'
import type { CardKind } from './sentenceMap'

interface Props {
  onAdd: (kind: CardKind) => void
  onClose: () => void
}

export function AddStepMenu({ onAdd, onClose }: Props) {
  const panelRef = useRef<HTMLDivElement>(null)

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose()
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [onClose])

  // Close on Escape
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  return (
    <div
      ref={panelRef}
      className="bg-white rounded-2xl border border-border-default shadow-xl w-80 max-h-[480px] overflow-y-auto"
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle sticky top-0 bg-white z-10">
        <span className="text-[13px] font-semibold text-text-primary">Add a step</span>
        <button
          onClick={onClose}
          className="text-text-tertiary hover:text-text-primary p-1 rounded-lg hover:bg-surface"
        >
          <RiCloseLine size={15} />
        </button>
      </div>

      <div className="py-2">
        {CARD_KIND_GROUPS.map(group => (
          <div key={group.label} className="mb-1">
            <p className="px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider text-text-tertiary">
              {group.label}
            </p>
            {group.kinds.map(kind => {
              const meta = CARD_KIND_LABELS[kind]
              const def  = SENTENCE_MAP[kind]
              return (
                <button
                  key={kind}
                  onClick={() => { onAdd(kind); onClose() }}
                  className="flex items-start gap-3 w-full px-4 py-2.5 text-left hover:bg-surface transition-colors"
                >
                  <span className={`mt-0.5 inline-flex items-center rounded-md px-2 py-0.5 text-[9px] font-bold tracking-wide flex-shrink-0 ${def.roleColor} ${def.roleTextColor}`}>
                    {def.role}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-text-primary leading-tight">{meta.label}</p>
                    <p className="text-[11px] text-text-tertiary mt-0.5 leading-snug">{meta.description}</p>
                  </div>
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
