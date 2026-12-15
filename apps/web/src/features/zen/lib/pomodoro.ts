export type PomodoroMode = 'focus' | 'break'

export const POMODORO_MS: Record<PomodoroMode, number> = {
  focus: 25 * 60_000,
  break: 5 * 60_000,
}

/** `endsAt` is set only while running; `remaining` is what was left when it last started or paused. */
export type PomodoroState = {
  mode: PomodoroMode
  endsAt: number | null
  remaining: number
}

export type PomodoroAction =
  | { type: 'START'; now: number }
  | { type: 'PAUSE'; now: number }
  | { type: 'TICK'; now: number }
  | { type: 'RESET' }
  | { type: 'SWITCH_MODE'; mode: PomodoroMode }

export const idlePomodoro = (mode: PomodoroMode): PomodoroState => ({
  mode,
  endsAt: null,
  remaining: POMODORO_MS[mode],
})

// Counting from a timestamp, not a decrement, keeps it right across throttled
// tabs and reloads. Clamped because `now` can lag START by up to a second.
export function getRemaining(state: PomodoroState, now: number) {
  if (state.endsAt === null) return state.remaining
  return Math.min(state.remaining, Math.max(0, state.endsAt - now))
}

export function pomodoroReducer(
  state: PomodoroState,
  action: PomodoroAction,
): PomodoroState {
  switch (action.type) {
    case 'START':
      return state.endsAt === null
        ? { ...state, endsAt: action.now + state.remaining }
        : state
    case 'PAUSE':
      return {
        ...state,
        endsAt: null,
        remaining: getRemaining(state, action.now),
      }
    case 'TICK':
      return state.endsAt !== null && action.now >= state.endsAt
        ? idlePomodoro(state.mode === 'focus' ? 'break' : 'focus')
        : state
    case 'RESET':
      return idlePomodoro(state.mode)
    case 'SWITCH_MODE':
      return idlePomodoro(action.mode)
  }
}

export function formatRemaining(ms: number) {
  const seconds = Math.ceil(ms / 1000)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`
}
