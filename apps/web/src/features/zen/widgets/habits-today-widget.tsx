import { useCheckInHabit } from '#/features/habits/api/use-check-in-habit'
import {
  WidgetMessage,
  WidgetShell,
} from '#/features/zen/components/widget-shell'
import { useTodayHabits } from '#/features/zen/hooks/use-today-habits'
import { HabitsPanel } from '#/features/zen/panels'
import { HabitType } from '#/types/api'
import type { Habit } from '#/types/api'
import { CaretRightIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

function HabitName({ habit, done }: { habit: Habit; done: boolean }) {
  return (
    <span className={cn('truncate', done && 'text-muted-foreground')}>
      {habit.icon && <span aria-hidden>{habit.icon} </span>}
      {habit.name}
    </span>
  )
}

function BooleanHabitRow({ habit, done }: { habit: Habit; done: boolean }) {
  const { checkIn, isLoading, isSaving } = useCheckInHabit(habit.id)

  return (
    <label className="flex min-w-0 items-center gap-3 py-1.5 text-sm">
      <Checkbox
        // Shows the new state while saving, until the lists refetch.
        checked={done !== isSaving}
        disabled={isLoading || isSaving}
        onCheckedChange={() => checkIn({ value_boolean: !done })}
      />
      <HabitName habit={habit} done={done} />
    </label>
  )
}

type RowsProps = { done: boolean; onOpen: (habitId: string) => void }

// Logging a number needs more room, so numeric habits open their full view.
function NumericHabitRow({
  habit,
  done,
  onOpen,
}: RowsProps & { habit: Habit }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(habit.id)}
      className="flex w-full min-w-0 items-center gap-3 rounded-sm py-1.5 text-sm outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
    >
      <CaretRightIcon
        className="size-4 shrink-0 text-muted-foreground"
        aria-hidden
      />
      <HabitName habit={habit} done={done} />
    </button>
  )
}

function HabitRows({ habits, done, onOpen }: RowsProps & { habits: Habit[] }) {
  return habits.map((habit) =>
    habit.type === HabitType.BOOLEAN ? (
      <BooleanHabitRow key={habit.id} habit={habit} done={done} />
    ) : (
      <NumericHabitRow
        key={habit.id}
        habit={habit}
        done={done}
        onOpen={onOpen}
      />
    ),
  )
}

export function HabitsTodayWidget() {
  const { t } = useTranslation()
  const { pending, done, isLoading, isError } = useTodayHabits()
  const label = t('zen.habits.label')
  const [open, setOpen] = useState(false)
  const [habitId, setHabitId] = useState<string | null>(null)

  const openHabit = (id: string) => {
    setHabitId(id)
    setOpen(true)
  }

  return (
    <WidgetShell
      label={label}
      panel={{
        title: t('routes.habits'),
        content: <HabitsPanel habitId={habitId} onHabitChange={setHabitId} />,
        open,
        // The corner button always starts from the list.
        onOpenChange: (next) => {
          if (next) setHabitId(null)
          setOpen(next)
        },
      }}
      className="items-stretch justify-start"
    >
      <h2 className="pb-2 text-xs text-muted-foreground">{label}</h2>
      {isLoading ? (
        <div className="flex flex-col gap-3 pt-1">
          <Skeleton className="h-5" />
          <Skeleton className="h-5" />
          <Skeleton className="h-5" />
        </div>
      ) : isError ? (
        <WidgetMessage>{t('zen.loadError')}</WidgetMessage>
      ) : (
        <ScrollArea className="min-h-0 flex-1">
          <div className="px-1">
            {pending.length === 0 && (
              <p className="py-1.5 text-sm text-muted-foreground">
                {t('zen.habits.empty')}
              </p>
            )}
            <HabitRows habits={pending} done={false} onOpen={openHabit} />
            {done.length > 0 && (
              <Collapsible className="mt-2 border-t pt-2">
                <CollapsibleTrigger className="group/trigger flex items-center gap-3 rounded-sm text-xs text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <CaretRightIcon className="size-3.5 transition-transform group-aria-expanded/trigger:rotate-90" />
                  {t('zen.habits.completed', { count: done.length })}
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <HabitRows habits={done} done onOpen={openHabit} />
                </CollapsibleContent>
              </Collapsible>
            )}
          </div>
        </ScrollArea>
      )}
    </WidgetShell>
  )
}
