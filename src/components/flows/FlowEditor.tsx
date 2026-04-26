'use client'

import { useState, useCallback, useTransition } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import {
  RiArrowLeftSLine,
  RiLoader4Line,
  RiUploadCloud2Line,
  RiCheckboxCircleLine,
  RiCloseLine,
  RiErrorWarningLine,
  RiFlashlightLine,
  RiAddLine,
  RiInformationLine,
} from '@remixicon/react'

import { FlowCard } from './FlowCard'
import { FlowSummary } from './FlowSummary'
import { CardTypePicker } from './CardTypePicker'
import { addCard, reorderCards, publishFlow } from '@/lib/flows/actions'
import type { CardType } from '@/lib/flows/schemas'
import type { Database, Json } from '@/lib/supabase/types'
import Link from 'next/link'

type FlowRow = Database['public']['Tables']['flows']['Row']
type FlowCardRow = Database['public']['Tables']['flow_cards']['Row']

interface CardValidationError {
  cardIndex: number
  errors: string[]
}

interface FlowEditorProps {
  flow: FlowRow
  initialCards: FlowCardRow[]
}

export function FlowEditor({ flow, initialCards }: FlowEditorProps) {
  const [cards, setCards] = useState<FlowCardRow[]>(initialCards)
  const [isDirty, setIsDirty] = useState(false)
  const [showPicker, setShowPicker] = useState(false)
  const [publishErrors, setPublishErrors] = useState<CardValidationError[]>([])
  const [publishSuccess, setPublishSuccess] = useState(false)
  const [isPublishing, startPublishTransition] = useTransition()
  const [isAddingCard, setIsAddingCard] = useState(false)
  const [addError, setAddError] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  // ── Drag-and-drop ────────────────────────────────────────────────────────────

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = cards.findIndex((c) => c.id === active.id)
    const newIndex = cards.findIndex((c) => c.id === over.id)
    if (oldIndex === -1 || newIndex === -1) return

    const reordered = arrayMove(cards, oldIndex, newIndex)
    setCards(reordered)
    setIsDirty(true)

    // Persist in the background
    reorderCards(
      flow.id,
      reordered.map((c) => c.id)
    ).catch(console.error)
  }

  // ── Add card ─────────────────────────────────────────────────────────────────

  async function handleAddCard(cardKind: string, type: CardType) {
    setIsAddingCard(true)
    setAddError(null)
    try {
      const { id } = await addCard(flow.id, type, cardKind)
      const newCard: FlowCardRow = {
        id,
        flow_id: flow.id,
        tenant_id: flow.tenant_id,
        type: type as FlowCardRow['type'],
        card_kind: cardKind,
        sort_order: cards.length,
        config: {},
        created_at: new Date().toISOString(),
      }
      setCards((prev) => [...prev, newCard])
      setIsDirty(true)
    } catch (err) {
      setAddError(err instanceof Error ? err.message : 'Failed to add card')
    } finally {
      setIsAddingCard(false)
    }
  }

  // ── Delete card ──────────────────────────────────────────────────────────────

  const handleDeleteCard = useCallback((cardId: string) => {
    setCards((prev) => prev.filter((c) => c.id !== cardId))
    setIsDirty(true)
  }, [])

  // ── Config change (optimistic) ────────────────────────────────────────────────

  const handleConfigChange = useCallback((cardId: string, newConfig: Record<string, unknown>) => {
    setCards((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, config: newConfig as unknown as Json } : c))
    )
    setIsDirty(true)
  }, [])

  // ── Publish ──────────────────────────────────────────────────────────────────

  function handlePublish() {
    setPublishErrors([])
    setPublishSuccess(false)

    startPublishTransition(async () => {
      try {
        await publishFlow(flow.id)
        setPublishSuccess(true)
        setIsDirty(false)
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Publish failed'

        // Parse card-level errors from publishFlow's error message format:
        // "Card 0 (KindX): err1, err2 | Card 1 ..."
        const cardErrors: CardValidationError[] = []
        const cardPattern = /Card (\d+) \([^)]+\): ([^|]+)/g
        let match: RegExpExecArray | null
        while ((match = cardPattern.exec(msg)) !== null) {
          cardErrors.push({
            cardIndex: parseInt(match[1], 10),
            errors: match[2].split(', ').map((s) => s.trim()),
          })
        }

        if (cardErrors.length > 0) {
          setPublishErrors(cardErrors)
        } else {
          setPublishErrors([{ cardIndex: -1, errors: [msg] }])
        }
      }
    })
  }

  // ── Render ───────────────────────────────────────────────────────────────────

  const globalPublishError = publishErrors.find((e) => e.cardIndex === -1)

  return (
    <div className="flex flex-col min-h-screen">
      {/* Top bar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-sm border-b border-gray-200 px-6 py-3">
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          {/* Back */}
          <Link
            href="/flows"
            className="flex-shrink-0 flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            <RiArrowLeftSLine size={16} />
            Flows
          </Link>

          <div className="w-px h-5 bg-gray-200" />

          {/* Flow name */}
          <h1 className="flex-1 min-w-0 text-sm font-semibold text-gray-900 truncate">
            {flow.name}
          </h1>

          {/* Status badge */}
          <span className={[
            'flex-shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize',
            flow.status === 'active'
              ? 'bg-green-100 text-green-700 ring-1 ring-inset ring-green-600/20'
              : flow.status === 'draft'
              ? 'bg-gray-100 text-gray-600 ring-1 ring-inset ring-gray-500/20'
              : 'bg-amber-100 text-amber-700 ring-1 ring-inset ring-amber-600/20',
          ].join(' ')}>
            {flow.status}
          </span>

          {/* View runs link */}
          <Link
            href={`/flows/${flow.id}/runs`}
            className="flex-shrink-0 text-sm text-gray-500 hover:text-gray-700 transition-colors hidden sm:block"
          >
            Runs
          </Link>

          {/* Publish button */}
          <button
            type="button"
            onClick={handlePublish}
            disabled={isPublishing || cards.length === 0}
            className="flex-shrink-0 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            {isPublishing ? (
              <>
                <RiLoader4Line size={14} className="animate-spin" />
                Publishing…
              </>
            ) : (
              <>
                <RiUploadCloud2Line size={14} />
                Publish Flow
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 px-6 py-6">
        <div className="max-w-3xl mx-auto space-y-4">
          {/* Flow summary bar */}
          <FlowSummary cards={cards} flowName={flow.name} />

          {/* Publish success */}
          {publishSuccess && (
            <div className="flex items-center gap-3 rounded-xl bg-green-50 border border-green-200 px-4 py-3">
              <RiCheckboxCircleLine size={18} className="flex-shrink-0 text-green-600" />
              <p className="text-sm font-medium text-green-800">Flow published successfully!</p>
              <button
                type="button"
                onClick={() => setPublishSuccess(false)}
                className="ml-auto text-green-600 hover:text-green-800"
                aria-label="Dismiss"
              >
                <RiCloseLine size={14} />
              </button>
            </div>
          )}

          {/* Global publish error */}
          {globalPublishError && (
            <div className="flex items-start gap-3 rounded-xl bg-red-50 border border-red-200 px-4 py-3">
              <RiErrorWarningLine size={18} className="flex-shrink-0 mt-0.5 text-red-600" />
              <div>
                <p className="text-sm font-medium text-red-800">Publish failed</p>
                {globalPublishError.errors.map((e, i) => (
                  <p key={i} className="text-sm text-red-700 mt-0.5">{e}</p>
                ))}
              </div>
            </div>
          )}

          {/* Add card error */}
          {addError && (
            <div className="flex items-center gap-3 rounded-xl bg-red-50 border border-red-200 px-4 py-3">
              <p className="text-sm text-red-700">{addError}</p>
            </div>
          )}

          {/* Card list */}
          {cards.length > 0 ? (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={cards.map((c) => c.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-3">
                  {cards.map((card, index) => {
                    const cardErrors = publishErrors.find((e) => e.cardIndex === index)
                    return (
                      <FlowCard
                        key={card.id}
                        card={card}
                        index={index}
                        validationErrors={cardErrors?.errors}
                        onDelete={handleDeleteCard}
                        onConfigChange={handleConfigChange}
                      />
                    )
                  })}
                </div>
              </SortableContext>
            </DndContext>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white py-16 px-8 text-center">
              <div className="mb-4 w-14 h-14 rounded-full bg-indigo-50 flex items-center justify-center">
                <RiFlashlightLine size={24} className="text-indigo-500" />
              </div>
              <h2 className="text-sm font-semibold text-gray-900 mb-1">No cards yet</h2>
              <p className="text-sm text-gray-500 max-w-xs mb-6">
                Start building your flow by adding a trigger card, then wire up inputs, rules, and actions.
              </p>
            </div>
          )}

          {/* Add card button */}
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => setShowPicker(true)}
              disabled={isAddingCard}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-dashed border-gray-300 bg-white px-6 py-3 text-sm font-medium text-gray-600 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
            >
              {isAddingCard ? (
                <>
                  <RiLoader4Line size={16} className="animate-spin" />
                  Adding…
                </>
              ) : (
                <>
                  <RiAddLine size={16} />
                  Add card
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Sticky "unsaved changes" bar */}
      {isDirty && !publishSuccess && (
        <div className="sticky bottom-0 z-20 border-t border-amber-200 bg-amber-50 px-6 py-3">
          <div className="max-w-3xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm text-amber-800">
              <RiInformationLine size={16} className="text-amber-600" />
              <span className="font-medium">You have unsaved changes.</span>
              <span className="text-amber-700 hidden sm:inline">Card configs auto-save as you type. Publish when ready.</span>
            </div>
            <button
              type="button"
              onClick={handlePublish}
              disabled={isPublishing}
              className="flex-shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-50 transition-colors"
            >
              Publish Now
            </button>
          </div>
        </div>
      )}

      {/* Card type picker modal */}
      {showPicker && (
        <CardTypePicker
          onSelect={handleAddCard}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  )
}
