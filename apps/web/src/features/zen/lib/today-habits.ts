type HabitLike = {
  id: string
  status: string
  active_weekdays: number[] | null
}

/**
 * GET /habits/today only returns what's still missing and ignores
 * active_weekdays, so "done" is derived: active, scheduled today, not missing.
 * `isoWeekday` is 1 (Mon) to 7 (Sun), in UTC like the rest of the habits API.
 */
export function splitTodayHabits<T extends HabitLike>(
  habits: T[],
  missing: { id: string }[],
  isoWeekday: number,
) {
  const missingIds = new Set(missing.map((habit) => habit.id))
  const scheduled = habits.filter(
    (habit) =>
      habit.status === 'active' &&
      (habit.active_weekdays?.includes(isoWeekday) ?? true),
  )
  return {
    pending: scheduled.filter((habit) => missingIds.has(habit.id)),
    done: scheduled.filter((habit) => !missingIds.has(habit.id)),
  }
}
