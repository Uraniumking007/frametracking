import { useState } from 'react'
import { Check, ChevronDown, ChevronUp, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useTime } from '@/hooks/use-time'
import {
  checklistActions,
  getUtcCycleKeys,
  isTaskCompletedForCurrentCycle,
  useChecklist,
  type ChecklistTask,
  type ResetCadence,
} from '@/lib/store/checklistStore'
import { deckLayoutActions, useDeckLayout } from '@/lib/store/deckLayoutStore'

function RadialProgressGauge({
  done,
  total,
  size = 'md',
}: {
  done: number
  total: number
  size?: 'sm' | 'md'
}) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0
  const radius = 20
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (pct / 100) * circumference

  return (
    <div
      className={`relative grid shrink-0 place-items-center ${size === 'sm' ? 'size-11' : 'size-14'}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 48 48"
        className="size-full -rotate-90"
      >
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth="3.5"
        />
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-300"
        />
      </svg>
      <span className="absolute text-xs font-bold tabular-nums text-foreground">
        {done}/{total}
      </span>
    </div>
  )
}

function DirectiveTile({
  task,
  done,
  scopePrefix,
  now,
}: {
  task: ChecklistTask
  done: boolean
  scopePrefix: string
  now: Date
}) {
  const inputId = `${scopePrefix}-task-${task.id}`

  return (
    <div className="dossier-tile" data-cleared={done ? 'true' : 'false'}>
      <div className="relative flex min-w-0 flex-1 items-center">
        <input
          id={inputId}
          type="checkbox"
          checked={done}
          onChange={() => checklistActions.toggleTask(task.id, now)}
          className="peer sr-only"
        />
        <label
          htmlFor={inputId}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 rounded-sm peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring"
        >
          <span
            aria-hidden="true"
            className={`grid size-4 shrink-0 rotate-45 place-items-center rounded-[2px] border transition-colors ${
              done
                ? 'border-void bg-void text-primary-foreground'
                : 'border-primary/60 bg-background/80 text-transparent'
            }`}
          >
            <Check className="-rotate-45 size-3 stroke-[3]" />
          </span>
          <span
            className={`truncate text-sm leading-snug ${
              done
                ? 'text-muted-foreground line-through'
                : 'font-medium text-foreground'
            }`}
          >
            {task.label}
          </span>
        </label>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {done && (
          <span className="font-hud hidden text-[10px] font-semibold uppercase tracking-wider text-void sm:inline">
            Cleared
          </span>
        )}
        <span className="font-hud rounded border border-border bg-background/80 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">
          {task.category}
        </span>
        {task.custom && (
          <button
            type="button"
            aria-label={`Delete task ${task.label}`}
            onClick={() => checklistActions.removeCustomTask(task.id)}
            className="cursor-pointer rounded p-1 text-muted-foreground hover:text-destructive-foreground"
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  )
}

function CadenceColumn({
  cadence,
  title,
  resetLabel,
  tasks,
  doneCount,
  draft,
  onDraftChange,
  now,
}: {
  cadence: ResetCadence
  title: string
  resetLabel: string
  tasks: ChecklistTask[]
  doneCount: number
  draft: string
  onDraftChange: (value: string) => void
  now: Date
}) {
  const inputId = `dossier-add-${cadence}`

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    checklistActions.addCustomTask(draft, cadence)
    onDraftChange('')
  }

  return (
    <div className="space-y-3 rounded-md border border-border/85 bg-background/45 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 pb-2.5">
        <div className="flex items-center gap-2">
          <h3 className="font-hud text-xs font-semibold uppercase tracking-[0.15em] text-primary">
            {title}
          </h3>
          <Badge
            variant="outline"
            className="border-void/40 bg-void/10 px-1.5 py-0 text-xs tabular-nums text-void"
          >
            {doneCount}/{tasks.length}
          </Badge>
        </div>
        <div className="flex items-center gap-2.5 text-xs">
          <span className="tabular-nums text-muted-foreground">{resetLabel}</span>
          <button
            type="button"
            onClick={() => checklistActions.resetCurrentCycle(cadence)}
            className="inline-flex cursor-pointer items-center gap-1 text-secondary-foreground hover:text-primary"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {tasks.map((task) => (
          <DirectiveTile
            key={task.id}
            task={task}
            done={isTaskCompletedForCurrentCycle(task, now)}
            scopePrefix="deck"
            now={now}
          />
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 pt-1">
        <Label htmlFor={inputId} className="sr-only">
          Add custom {cadence} directive
        </Label>
        <Input
          id={inputId}
          value={draft}
          onChange={(e) => onDraftChange(e.target.value)}
          placeholder={`Add ${cadence} directive…`}
          className="h-8 border-input bg-card text-xs"
        />
        <Button type="submit" size="sm" variant="secondary" className="h-8 px-2.5 text-xs">
          <Plus className="size-3.5" aria-hidden="true" />
          Add
        </Button>
      </form>
    </div>
  )
}

export function TennoChecklist({
  variant = 'rail',
}: {
  variant?: 'deck' | 'rail'
}) {
  const tasks = useChecklist()
  const { checklistCollapsed } = useDeckLayout()
  const now = useTime()
  const keys = getUtcCycleKeys(now)
  const [tab, setTab] = useState<ResetCadence>('daily')
  const [railDraft, setRailDraft] = useState('')
  const [dailyDraft, setDailyDraft] = useState('')
  const [weeklyDraft, setWeeklyDraft] = useState('')

  const dailyTasks = tasks.filter((t) => t.cadence === 'daily')
  const weeklyTasks = tasks.filter((t) => t.cadence === 'weekly')

  const dailyDone = dailyTasks.filter((t) =>
    isTaskCompletedForCurrentCycle(t, now),
  ).length

  const weeklyDone = weeklyTasks.filter((t) =>
    isTaskCompletedForCurrentCycle(t, now),
  ).length

  const totalDone = dailyDone + weeklyDone
  const totalTasks = tasks.length

  if (variant === 'deck') {
    const dailyPct = dailyTasks.length
      ? Math.round((dailyDone / dailyTasks.length) * 100)
      : 0

    const weeklyPct = weeklyTasks.length
      ? Math.round((weeklyDone / weeklyTasks.length) * 100)
      : 0

    return (
      <section
        aria-labelledby="checklist-heading"
        className="dossier-console mb-7 p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border/85 pb-4">
          <div className="flex items-center gap-3.5">
            <RadialProgressGauge done={totalDone} total={totalTasks} />
            <div>
              <span className="codex-kicker">
                Tenno Command Dossier // Personal Reset Log
              </span>
              <h2
                id="checklist-heading"
                className="font-display mt-0.5 text-lg font-semibold tracking-wide text-foreground sm:text-xl"
              >
                Daily &amp; Weekly Standing Directives
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="outline"
              className="border-primary/40 bg-background/70 px-2.5 py-1 text-xs tabular-nums text-foreground"
            >
              Daily UTC · {keys.dailyResetIn}
            </Badge>
            <Badge
              variant="outline"
              className="border-void/40 bg-background/70 px-2.5 py-1 text-xs tabular-nums text-foreground"
            >
              Weekly UTC · {keys.weeklyResetIn}
            </Badge>
            <Button
              type="button"
              size="sm"
              variant="outline"
              aria-expanded={!checklistCollapsed}
              onClick={() => deckLayoutActions.toggleChecklistCollapsed()}
              className="h-8 gap-1.5 font-hud text-[11px] uppercase tracking-wider"
            >
              {checklistCollapsed ? (
                <>
                  <ChevronDown className="size-3.5" aria-hidden="true" />
                  <span>Expand Dossier</span>
                </>
              ) : (
                <>
                  <ChevronUp className="size-3.5" aria-hidden="true" />
                  <span>Collapse Dossier</span>
                </>
              )}
            </Button>
          </div>
        </div>

        {checklistCollapsed ? (
          <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 rounded border border-border/80 bg-background/50 px-3 py-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-hud font-semibold uppercase tracking-wider text-primary">
                  Daily Directives
                </span>
                <span className="tabular-nums text-foreground">
                  {dailyDone}/{dailyTasks.length} cleared
                </span>
              </div>
              <Progress aria-label="Daily directive progress" value={dailyPct} className="h-1.5" />
            </div>
            <div className="space-y-1.5 rounded border border-border/80 bg-background/50 px-3 py-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-hud font-semibold uppercase tracking-wider text-void">
                  Weekly Directives
                </span>
                <span className="tabular-nums text-foreground">
                  {weeklyDone}/{weeklyTasks.length} cleared
                </span>
              </div>
              <Progress aria-label="Weekly directive progress" value={weeklyPct} className="h-1.5" />
            </div>
          </div>
        ) : (
          <div className="mt-4 grid gap-5 lg:grid-cols-2">
            <CadenceColumn
              cadence="daily"
              title="Daily Directives (00:00 UTC)"
              resetLabel={`Resets in ${keys.dailyResetIn}`}
              tasks={dailyTasks}
              doneCount={dailyDone}
              draft={dailyDraft}
              onDraftChange={setDailyDraft}
              now={now}
            />
            <CadenceColumn
              cadence="weekly"
              title="Weekly Directives (Mon 00:00 UTC)"
              resetLabel={`Resets in ${keys.weeklyResetIn}`}
              tasks={weeklyTasks}
              doneCount={weeklyDone}
              draft={weeklyDraft}
              onDraftChange={setWeeklyDraft}
              now={now}
            />
          </div>
        )}
      </section>
    )
  }

  const activeTasks = tab === 'daily' ? dailyTasks : weeklyTasks
  const activeDone = tab === 'daily' ? dailyDone : weeklyDone

  const progressPct = activeTasks.length
    ? Math.round((activeDone / activeTasks.length) * 100)
    : 0

  function handleRailAddTask(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    checklistActions.addCustomTask(railDraft, tab)
    setRailDraft('')
  }

  return (
    <section aria-labelledby="checklist-heading" className="dossier-console p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-center gap-3">
          <RadialProgressGauge done={activeDone} total={activeTasks.length} size="sm" />
          <div>
            <span className="codex-kicker">Command Dossier</span>
            <h3
              id="checklist-heading"
              className="font-display mt-0.5 text-base font-semibold tracking-wide text-foreground"
            >
              Reset Directives
            </h3>
          </div>
        </div>
        <button
          type="button"
          onClick={() => checklistActions.resetCurrentCycle(tab)}
          className="inline-flex cursor-pointer items-center gap-1 text-xs text-secondary-foreground hover:text-primary"
        >
          <RotateCcw className="size-3" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="mt-3 space-y-1.5">
        <Progress aria-label={`${tab} reset completion`} value={progressPct} className="h-1.5" />
        <div className="text-right text-xs tabular-nums text-muted-foreground">
          Resets in {tab === 'daily' ? keys.dailyResetIn : keys.weeklyResetIn}
        </div>
      </div>

      <Tabs
        value={tab}
        onValueChange={(value) => {
          if (value === 'daily' || value === 'weekly') setTab(value)
        }}
        className="mt-3"
      >
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="daily" className="text-xs">
            Daily ({dailyDone}/{dailyTasks.length})
          </TabsTrigger>
          <TabsTrigger value="weekly" className="text-xs">
            Weekly ({weeklyDone}/{weeklyTasks.length})
          </TabsTrigger>
        </TabsList>

        {(['daily', 'weekly'] as const).map((cadence) => {
          const list = cadence === 'daily' ? dailyTasks : weeklyTasks

          return (
            <TabsContent key={cadence} value={cadence} className="mt-2 space-y-2">
              {list.map((task) => (
                <DirectiveTile
                  key={task.id}
                  task={task}
                  done={isTaskCompletedForCurrentCycle(task, now)}
                  scopePrefix="rail"
                  now={now}
                />
              ))}
            </TabsContent>
          )
        })}
      </Tabs>

      <form onSubmit={handleRailAddTask} className="mt-3 flex gap-2 border-t border-border pt-3">
        <Label htmlFor="custom-checklist-input" className="sr-only">
          Add custom {tab} objective
        </Label>
        <Input
          id="custom-checklist-input"
          value={railDraft}
          onChange={(e) => setRailDraft(e.target.value)}
          placeholder={`Add ${tab} directive…`}
          className="h-8 border-input bg-card text-xs"
        />
        <Button type="submit" size="sm" variant="secondary" className="h-8 px-2.5 text-xs">
          <Plus className="size-3.5" aria-hidden="true" />
          Add
        </Button>
      </form>
    </section>
  )
}
