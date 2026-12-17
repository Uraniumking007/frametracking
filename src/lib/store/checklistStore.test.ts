import { describe, expect, it } from 'vitest'
import {
  checklistActions,
  getUtcCycleKeys,
  isTaskCompletedForCurrentCycle,
  useChecklist,
  type ChecklistTask,
} from './checklistStore'

describe('getUtcCycleKeys', () => {
  it('computes Monday-anchored weekly keys and UTC daily rollover', () => {
    const wednesday = new Date('2026-12-16T22:50:00Z')
    const wedKeys = getUtcCycleKeys(wednesday)

    expect(wedKeys.dailyKey).toBe('2026-12-16')
    expect(wedKeys.weeklyKey).toBe('2026-12-14')
    expect(wedKeys.dailyResetIn).toBe('1h 10m')

    const nextMonday = new Date('2026-12-21T00:05:00Z')
    const monKeys = getUtcCycleKeys(nextMonday)

    expect(monKeys.dailyKey).toBe('2026-12-21')
    expect(monKeys.weeklyKey).toBe('2026-12-21')
  })
})

describe('isTaskCompletedForCurrentCycle', () => {
  it('expires daily completions at 00:00 UTC automatically', () => {
    const task: ChecklistTask = {
      id: 'daily-sortie',
      label: 'Daily Sortie',
      cadence: 'daily',
      category: 'Sortie',
      completedCycleKey: '2026-12-16',
      custom: false,
    }

    expect(
      isTaskCompletedForCurrentCycle(task, new Date('2026-12-16T23:59:00Z')),
    ).toBe(true)
    expect(
      isTaskCompletedForCurrentCycle(task, new Date('2026-12-17T00:00:01Z')),
    ).toBe(false)
  })

  it('keeps weekly completions active until Monday 00:00 UTC', () => {
    const weeklyTask: ChecklistTask = {
      id: 'weekly-archon',
      label: 'Weekly Archon Hunt',
      cadence: 'weekly',
      category: 'Narmer',
      completedCycleKey: '2026-12-14',
      custom: false,
    }

    expect(
      isTaskCompletedForCurrentCycle(weeklyTask, new Date('2026-12-20T23:59:00Z')),
    ).toBe(true)
    expect(
      isTaskCompletedForCurrentCycle(weeklyTask, new Date('2026-12-21T00:01:00Z')),
    ).toBe(false)
  })
})

describe('checklistActions', () => {
  it('exposes hook and mutators cleanly', () => {
    expect(useChecklist).toBeTypeOf('function')
    checklistActions.toggleTask('daily-sortie', new Date('2026-12-16T12:00:00Z'))
    checklistActions.resetCurrentCycle('daily')
  })
})
