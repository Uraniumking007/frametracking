import { z } from 'zod'
import { Store } from '@tanstack/store'
import { useStore } from '@tanstack/react-store'

export type ResetCadence = 'daily' | 'weekly'

export type ChecklistTask = {
  id: string
  label: string
  cadence: ResetCadence
  category: string
  completedCycleKey: string | null
  custom: boolean
}

type CycleKeys = {
  dailyKey: string
  weeklyKey: string
  dailyResetIn: string
  weeklyResetIn: string
}

const STORAGE_KEY = 'frametracking_checklist_v1'

const taskSchema = z.object({
  id: z.string(),
  label: z.string(),
  cadence: z.enum(['daily', 'weekly']),
  category: z.string(),
  completedCycleKey: z.string().nullable(),
  custom: z.boolean(),
})

const checklistSchema = z.array(taskSchema)

const defaultTasks: ChecklistTask[] = [
  {
    id: 'daily-sortie',
    label: 'Daily Sortie (3 Missions)',
    cadence: 'daily',
    category: 'Sortie',
    completedCycleKey: null,
    custom: false,
  },
  {
    id: 'daily-incursions',
    label: 'Steel Path Incursions (5x Essence)',
    cadence: 'daily',
    category: 'Steel Path',
    completedCycleKey: null,
    custom: false,
  },
  {
    id: 'daily-standing',
    label: 'Syndicate & Hub Standing Caps',
    cadence: 'daily',
    category: 'Standing',
    completedCycleKey: null,
    custom: false,
  },
  {
    id: 'daily-forma',
    label: 'Foundry Forma & Steel Essence Shop',
    cadence: 'daily',
    category: 'Foundry',
    completedCycleKey: null,
    custom: false,
  },
  {
    id: 'weekly-archon',
    label: 'Weekly Archon Hunt (Archon Shard)',
    cadence: 'weekly',
    category: 'Narmer',
    completedCycleKey: null,
    custom: false,
  },
  {
    id: 'weekly-netracells',
    label: 'Netracells & Deep / Temporal Archimedea',
    cadence: 'weekly',
    category: 'Sanctum',
    completedCycleKey: null,
    custom: false,
  },
  {
    id: 'weekly-circuit',
    label: 'Duviri Circuit Reward Track',
    cadence: 'weekly',
    category: 'Duviri',
    completedCycleKey: null,
    custom: false,
  },
  {
    id: 'weekly-ironwake',
    label: 'Iron Wake Riven Slivers & Kuva',
    cadence: 'weekly',
    category: 'Vendor',
    completedCycleKey: null,
    custom: false,
  },
  {
    id: 'weekly-ayatan',
    label: "Maroo's Weekly Ayatan Treasure",
    cadence: 'weekly',
    category: 'Treasure',
    completedCycleKey: null,
    custom: false,
  },
]

function loadChecklist(): ChecklistTask[] {
  if (typeof window === 'undefined') {
    return defaultTasks
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)

    if (!raw) return defaultTasks
    const parsed = checklistSchema.safeParse(JSON.parse(raw))

    if (parsed.success && parsed.data.length > 0) {
      return parsed.data
    }
  } catch (error) {
    console.warn('Failed to load Tenno checklist:', error)
  }

  return defaultTasks
}

function saveChecklist(tasks: ChecklistTask[]): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  } catch (error) {
    console.warn('Failed to save Tenno checklist:', error)
  }
}

const checklistStore = new Store<ChecklistTask[]>(loadChecklist())

checklistStore.subscribe(({ currentVal }) => {
  saveChecklist(currentVal)
})

function formatUtcDateKey(date: Date): string {
  return date.toISOString().slice(0, 10)
}

function formatDurationCompact(ms: number): string {
  const totalMinutes = Math.max(0, Math.floor(ms / 60_000))
  const days = Math.floor(totalMinutes / (60 * 24))
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60)
  const minutes = totalMinutes % 60

  if (days > 0) {
    return `${days}d ${hours}h`
  }

  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
}

/**
 * Compute UTC daily (00:00 UTC) and weekly (Monday 00:00 UTC) cycle keys and countdowns.
 */
export function getUtcCycleKeys(now: Date = new Date()): CycleKeys {
  const dailyKey = formatUtcDateKey(now)

  const nextDaily = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0,
    0,
    0,
  )

  const daysSinceMonday = (now.getUTCDay() + 6) % 7

  const mondayStart = new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() - daysSinceMonday,
      0,
      0,
      0,
    ),
  )

  const weeklyKey = formatUtcDateKey(mondayStart)
  const nextMonday = mondayStart.getTime() + 7 * 24 * 60 * 60 * 1000

  return {
    dailyKey,
    weeklyKey,
    dailyResetIn: formatDurationCompact(nextDaily - now.getTime()),
    weeklyResetIn: formatDurationCompact(nextMonday - now.getTime()),
  }
}

/**
 * Check whether a checklist task was completed in the active UTC reset cycle.
 */
export function isTaskCompletedForCurrentCycle(
  task: ChecklistTask,
  now: Date = new Date(),
): boolean {
  const keys = getUtcCycleKeys(now)
  const activeKey = task.cadence === 'daily' ? keys.dailyKey : keys.weeklyKey

  return task.completedCycleKey === activeKey
}

/**
 * Subscribe to the persisted Tenno daily & weekly reset checklist store.
 */
export function useChecklist(): ChecklistTask[] {
  return useStore(checklistStore)
}

/**
 * Mutators for toggling, adding, removing, and resetting checklist objectives.
 */
export const checklistActions = {
  toggleTask(id: string, now: Date = new Date()): void {
    const keys = getUtcCycleKeys(now)

    checklistStore.setState((prev) =>
      prev.map((task) => {
        if (task.id !== id) return task

        const activeKey =
          task.cadence === 'daily' ? keys.dailyKey : keys.weeklyKey

        return {
          ...task,
          completedCycleKey:
            task.completedCycleKey === activeKey ? null : activeKey,
        }
      }),
    )
  },
  addCustomTask(label: string, cadence: ResetCadence): void {
    const clean = label.trim()

    if (!clean) return

    const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`

    checklistStore.setState((prev) => [
      ...prev,
      {
        id,
        label: clean,
        cadence,
        category: 'Custom',
        completedCycleKey: null,
        custom: true,
      },
    ])
  },
  removeCustomTask(id: string): void {
    checklistStore.setState((prev) =>
      prev.filter((task) => !(task.id === id && task.custom)),
    )
  },
  resetCurrentCycle(cadence: ResetCadence): void {
    checklistStore.setState((prev) =>
      prev.map((task) =>
        task.cadence === cadence ? { ...task, completedCycleKey: null } : task,
      ),
    )
  },
}
