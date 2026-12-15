import { useHabits } from '#/features/habits/api/get-habits'
import { useHabitsToday } from '#/features/habits/api/get-habits-today'
import { splitTodayHabits } from '#/features/zen/lib/today-habits'
import { todayUTC } from '#/lib/date'

export function useTodayHabits() {
  const habits = useHabits({})
  const missing = useHabitsToday()
  const isoWeekday = new Date(todayUTC()).getUTCDay() || 7

  return {
    ...splitTodayHabits(habits.data ?? [], missing.data ?? [], isoWeekday),
    isLoading: habits.isLoading || missing.isLoading,
    isError: !habits.data || !missing.data,
  }
}
