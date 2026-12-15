import { useCheckInHabit } from '#/features/habits/api/use-check-in-habit'
import {
  WidgetMessage,
  WidgetShell,
} from '#/features/zen/components/widget-shell'
import { useTodayHabits } from '#/features/zen/hooks/use-today-habits'
import { HabitType } from '#/types/api'
import type { Habit } from '#/types/api'
import { CaretRightIcon } from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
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

// Logging a number needs the full page, so numeric habits only link there.
function NumericHabitRow({ habit, done }: { habit: Habit; done: boolean }) {
  return (
    <Link
      to="/dashboard/habits/$habitId"
      params={{ habitId: habit.id }}
      className="flex min-w-0 items-center gap-3 rounded-sm py-1.5 text-sm outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
    >
      <CaretRightIcon
        className="size-4 shrink-0 text-muted-foreground"
        aria-hidden
      />
      <HabitName habit={habit} done={done} />
    </Link>
  )
}

function HabitRows({ habits, done }: { habits: Habit[]; done: boolean }) {
  return habits.map((habit) =>
    habit.type === HabitType.BOOLEAN ? (
      <BooleanHabitRow key={habit.id} habit={habit} done={done} />
    ) : (
      <NumericHabitRow key={habit.id} habit={habit} done={done} />
    ),
  )
}

export function HabitsTodayWidget() {
  const { t } = useTranslation()
  const { pending, done, isLoading, isError } = useTodayHabits()
  const label = t('zen.habits.label')

  return (
    <WidgetShell
      label={label}
      href="/dashboard/habits"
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
            <HabitRows habits={pending} done={false} />
            {done.length > 0 && (
              <Collapsible className="mt-2 border-t pt-2">
                <CollapsibleTrigger className="group/trigger flex items-center gap-3 rounded-sm text-xs text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <CaretRightIcon className="size-3.5 transition-transform group-aria-expanded/trigger:rotate-90" />
                  {t('zen.habits.completed', { count: done.length })}
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <HabitRows habits={done} done />
                </CollapsibleContent>
              </Collapsible>
            )}
          </div>
        </ScrollArea>
      )}
    </WidgetShell>
  )
}
