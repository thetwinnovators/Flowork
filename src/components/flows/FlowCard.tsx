'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  RiDraggable,
  RiDeleteBinLine,
  RiArrowDownSLine,
  RiLoader4Line,
  RiErrorWarningLine,
} from '@remixicon/react'
import { CARD_KINDS } from '@/lib/flows/schemas'
import { updateCard, deleteCard } from '@/lib/flows/actions'
import type { CardType } from '@/lib/flows/schemas'
import type { Database } from '@/lib/supabase/types'

type FlowCardRow = Database['public']['Tables']['flow_cards']['Row']
type Json = Database['public']['Tables']['flow_cards']['Row']['config']

interface FlowCardProps {
  card: FlowCardRow
  index: number
  validationErrors?: string[]
  onDelete: (cardId: string) => void
  onConfigChange: (cardId: string, config: Record<string, unknown>) => void
}

const TYPE_STYLES: Record<CardType, { badge: string; border: string; handle: string }> = {
  trigger: {
    badge: 'bg-blue-100 text-blue-700 ring-1 ring-inset ring-blue-600/20',
    border: 'border-l-blue-400',
    handle: 'text-blue-300 hover:text-blue-500',
  },
  input: {
    badge: 'bg-gray-100 text-gray-600 ring-1 ring-inset ring-gray-500/20',
    border: 'border-l-gray-300',
    handle: 'text-gray-300 hover:text-gray-500',
  },
  rule: {
    badge: 'bg-amber-100 text-amber-700 ring-1 ring-inset ring-amber-600/20',
    border: 'border-l-amber-400',
    handle: 'text-amber-300 hover:text-amber-500',
  },
  action: {
    badge: 'bg-green-100 text-green-700 ring-1 ring-inset ring-green-600/20',
    border: 'border-l-green-400',
    handle: 'text-green-300 hover:text-green-500',
  },
}

// ─── Config Field Renderer ────────────────────────────────────────────────────

function ConfigField({
  fieldKey,
  value,
  onChange,
}: {
  fieldKey: string
  value: unknown
  onChange: (val: unknown) => void
}) {
  const label = fieldKey
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (s) => s.toUpperCase())
    .trim()

  // Array field (e.g. fileTypes, lineItems)
  if (Array.isArray(value)) {
    const strVal = Array.isArray(value) && typeof value[0] !== 'object'
      ? (value as string[]).join(', ')
      : JSON.stringify(value, null, 2)
    return (
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-gray-600">{label}</label>
        <textarea
          className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400/20 resize-none transition-colors"
          rows={3}
          defaultValue={strVal}
          onBlur={(e) => {
            try {
              onChange(JSON.parse(e.target.value))
            } catch {
              onChange(e.target.value.split(',').map((s) => s.trim()).filter(Boolean))
            }
          }}
        />
      </div>
    )
  }

  // Object field
  if (value !== null && typeof value === 'object') {
    return (
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-gray-600">{label}</label>
        <textarea
          className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm font-mono text-gray-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400/20 resize-none transition-colors"
          rows={4}
          defaultValue={JSON.stringify(value, null, 2)}
          onBlur={(e) => {
            try {
              onChange(JSON.parse(e.target.value))
            } catch {
              // keep as-is
            }
          }}
        />
      </div>
    )
  }

  // Select for known enum fields
  if (fieldKey === 'method') {
    const options = ['GET', 'POST', 'PUT']
    return (
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-gray-600">{label}</label>
        <select
          className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400/20 transition-colors"
          defaultValue={(value as string) ?? 'POST'}
          onChange={(e) => onChange(e.target.value)}
        >
          {options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      </div>
    )
  }

  if (fieldKey === 'operator') {
    const options = ['eq', 'gt', 'lt', 'contains', 'not_eq']
    return (
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-gray-600">{label}</label>
        <select
          className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400/20 transition-colors"
          defaultValue={(value as string) ?? 'eq'}
          onChange={(e) => onChange(e.target.value)}
        >
          {options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      </div>
    )
  }

  // Number field
  if (typeof value === 'number') {
    return (
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-gray-600">{label}</label>
        <input
          type="number"
          className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400/20 transition-colors"
          defaultValue={value}
          onBlur={(e) => onChange(Number(e.target.value))}
        />
      </div>
    )
  }

  // Textarea for long string fields
  const longFields = ['bodyTemplate', 'cron', 'secret']
  if (longFields.includes(fieldKey)) {
    return (
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-gray-600">{label}</label>
        <textarea
          className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400/20 resize-none transition-colors"
          rows={3}
          defaultValue={(value as string) ?? ''}
          onBlur={(e) => onChange(e.target.value)}
        />
      </div>
    )
  }

  // Default: text input
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-gray-600">{label}</label>
      <input
        type={fieldKey.toLowerCase().includes('email') ? 'email' : fieldKey.toLowerCase().includes('url') || fieldKey === 'portalUrl' ? 'url' : 'text'}
        className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-400/20 transition-colors"
        defaultValue={(value as string) ?? ''}
        onBlur={(e) => onChange(e.target.value)}
      />
    </div>
  )
}

// ─── FlowCard ─────────────────────────────────────────────────────────────────

export function FlowCard({ card, index, validationErrors, onDelete, onConfigChange }: FlowCardProps) {
  const [expanded, setExpanded] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const kindDef = CARD_KINDS[card.card_kind]
  const type = (card.type ?? 'action') as CardType
  const styles = TYPE_STYLES[type] ?? TYPE_STYLES.action

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 10 : undefined,
  }

  // Parse current config as a plain object
  const configObj = (card.config && typeof card.config === 'object' && !Array.isArray(card.config))
    ? (card.config as Record<string, unknown>)
    : {}

  // Get schema shape keys from zod schema
  function getSchemaKeys(): string[] {
    if (!kindDef) return []
    const schema = kindDef.schema
    // Try to access the shape (works for ZodObject)
    const shape = (schema as unknown as { shape?: Record<string, unknown> }).shape
    if (shape) return Object.keys(shape)
    return Object.keys(configObj)
  }

  const schemaKeys = getSchemaKeys()
  // Merge schema keys with existing config keys (schema keys first for ordering)
  const allKeys = [...new Set([...schemaKeys, ...Object.keys(configObj)])]

  const handleFieldChange = useCallback((fieldKey: string, val: unknown) => {
    const newConfig = { ...configObj, [fieldKey]: val }
    onConfigChange(card.id, newConfig)

    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      setIsSaving(true)
      setSaveError(null)
      try {
        await updateCard(card.id, newConfig)
      } catch (err) {
        setSaveError(err instanceof Error ? err.message : 'Failed to save')
      } finally {
        setIsSaving(false)
      }
    }, 800)
  }, [card.id, configObj, onConfigChange])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  async function handleDelete() {
    try {
      await deleteCard(card.id)
      onDelete(card.id)
    } catch (err) {
      console.error('Failed to delete card:', err)
    }
  }

  const hasErrors = validationErrors && validationErrors.length > 0

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={[
        'group relative bg-white rounded-xl border border-gray-200 shadow-sm',
        'border-l-4',
        styles.border,
        hasErrors ? 'ring-2 ring-red-300 border-red-200' : '',
        isDragging ? 'shadow-lg' : 'hover:shadow-md',
        'transition-shadow',
      ].join(' ')}
    >
      {/* Card header */}
      <div className="flex items-center gap-3 px-4 py-3">
        {/* Drag handle */}
        <button
          type="button"
          className={[
            'flex-shrink-0 cursor-grab active:cursor-grabbing touch-none select-none',
            styles.handle,
            'transition-colors',
          ].join(' ')}
          aria-label="Drag to reorder"
          {...attributes}
          {...listeners}
        >
          <RiDraggable size={18} />
        </button>

        {/* Step number */}
        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-gray-100 text-gray-500 text-xs font-semibold flex items-center justify-center">
          {index + 1}
        </span>

        {/* Type badge */}
        <span className={`flex-shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${styles.badge}`}>
          {type}
        </span>

        {/* Kind label */}
        <span className="flex-1 min-w-0 text-sm font-medium text-gray-900 truncate">
          {kindDef?.label ?? card.card_kind}
        </span>

        {/* Save state indicator */}
        {isSaving && (
          <span className="flex-shrink-0 text-xs text-gray-400 flex items-center gap-1">
            <RiLoader4Line size={12} className="animate-spin" />
            Saving…
          </span>
        )}

        {/* Collapse/expand */}
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          aria-label={expanded ? 'Collapse card' : 'Expand card'}
        >
          <RiArrowDownSLine
            size={16}
            className={`transition-transform ${expanded ? '' : '-rotate-90'}`}
          />
        </button>

        {/* Delete */}
        <button
          type="button"
          onClick={handleDelete}
          className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
          aria-label="Delete card"
        >
          <RiDeleteBinLine size={14} />
        </button>
      </div>

      {/* Expanded config */}
      {expanded && (
        <div className="px-4 pb-4">
          {/* Kind description */}
          {kindDef?.description && (
            <p className="text-xs text-gray-500 mb-3 ml-[52px]">{kindDef.description}</p>
          )}

          {/* Config fields */}
          {allKeys.length > 0 ? (
            <div className="ml-[52px] grid grid-cols-1 sm:grid-cols-2 gap-3">
              {allKeys.map((key) => (
                <ConfigField
                  key={key}
                  fieldKey={key}
                  value={configObj[key] ?? ''}
                  onChange={(val) => handleFieldChange(key, val)}
                />
              ))}
            </div>
          ) : (
            <div className="ml-[52px] rounded-lg bg-gray-50 border border-dashed border-gray-200 px-4 py-3">
              <p className="text-xs text-gray-500 text-center">This card has no configurable fields.</p>
            </div>
          )}

          {/* Save error */}
          {saveError && (
            <div className="ml-[52px] mt-3 rounded-lg bg-red-50 border border-red-200 px-3 py-2">
              <p className="text-xs text-red-600">{saveError}</p>
            </div>
          )}

          {/* Validation errors */}
          {hasErrors && (
            <div className="ml-[52px] mt-3 rounded-lg bg-red-50 border border-red-200 px-3 py-2 space-y-1">
              {validationErrors.map((err, i) => (
                <p key={i} className="text-xs text-red-600 flex items-start gap-1.5">
                  <RiErrorWarningLine size={12} className="flex-shrink-0 mt-0.5" />
                  {err}
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
