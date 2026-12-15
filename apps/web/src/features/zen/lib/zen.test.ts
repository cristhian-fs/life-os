// Run with: node --test src/features/zen/lib/zen.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getMood } from './mood.ts'
import {
  POMODORO_MS,
  formatRemaining,
  getRemaining,
  idlePomodoro,
  pomodoroReducer,
} from './pomodoro.ts'
import { splitTodayHabits } from './today-habits.ts'

test('mood thresholds', () => {
  assert.equal(getMood(null), 'neutral')
  assert.equal(getMood(0), 'sad')
  assert.equal(getMood(0.49), 'neutral')
  assert.equal(getMood(0.5), 'content')
  assert.equal(getMood(1), 'happy')
})

test('pomodoro pauses, resumes and finishes by timestamp', () => {
  let state = pomodoroReducer(idlePomodoro('focus'), { type: 'START', now: 0 })
  assert.equal(getRemaining(state, -500), POMODORO_MS.focus)

  state = pomodoroReducer(state, { type: 'PAUSE', now: 60_000 })
  assert.equal(formatRemaining(getRemaining(state, 999_999)), '24:00')

  state = pomodoroReducer(state, { type: 'START', now: 100_000 })
  const end = 100_000 + 24 * 60_000
  assert.equal(pomodoroReducer(state, { type: 'TICK', now: end - 1 }), state)

  // Survives a reload, even when the tab reopens long after the end.
  const restored = JSON.parse(JSON.stringify(state))
  assert.deepEqual(
    pomodoroReducer(restored, { type: 'TICK', now: end + 1e7 }),
    idlePomodoro('break'),
  )
})

test('today split ignores archived and unscheduled habits', () => {
  const habit = (
    id: string,
    active_weekdays: number[] | null = null,
    status = 'active',
  ) => ({ id, status, active_weekdays })
  const { pending, done } = splitTodayHabits(
    [
      habit('a'),
      habit('b'),
      habit('c', [1]),
      habit('d', [2]),
      habit('e', null, 'archived'),
    ],
    [{ id: 'a' }, { id: 'd' }],
    1,
  )
  assert.deepEqual(
    pending.map((h) => h.id),
    ['a'],
  )
  assert.deepEqual(
    done.map((h) => h.id),
    ['b', 'c'],
  )
})
