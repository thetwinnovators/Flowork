'use client'

import { useLaunchChecklist } from '@/lib/lrc-system/useLaunchChecklist'
import { LaunchChecklistButton } from './LaunchChecklistButton'
import { LaunchChecklistDrawer } from './LaunchChecklistDrawer'

export function LaunchChecklist() {
  const {
    state,
    isOpen,
    setIsOpen,
    searchQuery,
    setSearchQuery,
    filterStatus,
    setFilterStatus,
    setTaskStatus,
    flagTask,
    rescan,
    toggleCategory,
    overall,
    categoryProgress,
    getFilteredTasks,
    categories,
  } = useLaunchChecklist()

  // Don't render until state is loaded
  if (!state) return null

  return (
    <>
      <LaunchChecklistButton
        onClick={() => setIsOpen(true)}
        completedPercentage={overall.percentage}
        criticalIncomplete={overall.criticalIncomplete}
      />

      <LaunchChecklistDrawer
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        categories={categories}
        categoryProgress={categoryProgress}
        expandedCategoryIds={state.expandedCategoryIds}
        toggleCategory={toggleCategory}
        getFilteredTasks={getFilteredTasks}
        taskStates={state.taskStates}
        setTaskStatus={setTaskStatus}
        flagTask={flagTask}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        filterStatus={filterStatus}
        setFilterStatus={setFilterStatus}
        rescan={rescan}
        overall={overall}
      />
    </>
  )
}
