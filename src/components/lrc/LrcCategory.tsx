'use client'

import { useState } from 'react'
import { RiArrowDownSLine } from '@remixicon/react'
import { LrcTaskRow } from './LrcTaskRow'
import type { LrcTask } from './LrcTaskRow'

export interface LrcCategoryWithTasks {
  id: string
  title: string
  tasks: LrcTask[]
}

interface LrcCategoryProps {
  category: LrcCategoryWithTasks
}

export function LrcCategory({ category }: LrcCategoryProps) {
  const [isOpen, setIsOpen] = useState(false)

  const tasks = category.tasks
  const totalTasks = tasks.length
  const completeTasks = tasks.filter((t) => t.status === 'COMPLETE').length
  const allComplete = totalTasks > 0 && completeTasks === totalTasks

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      {/* Category header — clickable to toggle */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-50 transition-colors group"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-3 min-w-0">
          <RiArrowDownSLine
            size={18}
            className={`text-gray-400 flex-shrink-0 transition-transform duration-250 ${isOpen ? 'rotate-180' : ''}`}
          />
          <span className="font-semibold text-gray-900 text-base truncate">
            {category.title}
          </span>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0 ml-4">
          {/* Mini progress bar */}
          <div className="hidden sm:flex items-center gap-2">
            <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: totalTasks === 0 ? '0%' : `${(completeTasks / totalTasks) * 100}%`,
                  background: allComplete
                    ? 'linear-gradient(90deg, #16a34a, #22c55e)'
                    : 'linear-gradient(90deg, #6366f1, #818cf8)',
                }}
              />
            </div>
          </div>
          <span
            className={`text-sm font-semibold tabular-nums px-2.5 py-0.5 rounded-full ${
              allComplete
                ? 'bg-green-100 text-green-700'
                : completeTasks > 0
                ? 'bg-indigo-100 text-indigo-700'
                : 'bg-gray-100 text-gray-500'
            }`}
          >
            {completeTasks}/{totalTasks}
          </span>
        </div>
      </button>

      {/* Collapsible task list */}
      <div
        className={`transition-all duration-300 ease-in-out overflow-hidden ${
          isOpen ? 'max-h-[9999px] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        {tasks.length === 0 ? (
          <div className="px-5 py-6 text-center text-sm text-gray-400 border-t border-gray-100">
            No tasks in this category.
          </div>
        ) : (
          <div className="divide-y divide-gray-100 border-t border-gray-100">
            {tasks.map((task) => (
              <LrcTaskRow key={task.id} task={task} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

