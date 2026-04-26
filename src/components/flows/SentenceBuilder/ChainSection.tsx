'use client'

import { useState } from 'react'
import { RiAddLine } from '@remixicon/react'
import { AddStepMenu } from './AddStepMenu'
import type { CardKind } from './sentenceMap'

interface Props {
  onAdd: (kind: CardKind) => void
}

export function ChainSection({ onAdd }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative flex flex-col items-start gap-1 pt-2 pl-9">
      {/* Dotted connector */}
      <div className="absolute left-3 top-0 w-px h-4 border-l-2 border-dashed border-border-subtle" />

      <button
        onClick={() => setOpen(prev => !prev)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl border border-dashed border-border-default text-text-tertiary hover:text-text-primary hover:border-border-default hover:bg-surface text-[13px] transition-all"
      >
        <RiAddLine size={14} />
        Add another step
      </button>

      {open && (
        <div className="mt-1">
          <AddStepMenu onAdd={onAdd} onClose={() => setOpen(false)} />
        </div>
      )}
    </div>
  )
}
