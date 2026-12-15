import { useClock } from '#/features/zen/hooks/use-clock'
import { getAudioContext, playChime } from '#/features/zen/lib/audio'
import {
  getRemaining,
  idlePomodoro,
  pomodoroReducer,
} from '#/features/zen/lib/pomodoro'
import type {
  PomodoroAction,
  PomodoroMode,
  PomodoroState,
} from '#/features/zen/lib/pomodoro'
import { useLocalStorage } from '#/hooks/use-local-storage'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

// Background tabs may only wake once a minute, so the chime can be that late.
// Older than this means the tab was closed when it ended: switch mode quietly.
const NOTIFY_WITHIN_MS = 90_000

function blinkTitleUntilFocus(message: string) {
  if (document.hasFocus()) return
  const original = document.title
  const timer = setInterval(() => {
    document.title = document.title === message ? original : message
  }, 1000)
  window.addEventListener(
    'focus',
    () => {
      clearInterval(timer)
      document.title = original
    },
    { once: true },
  )
}

export function usePomodoro() {
  const { t } = useTranslation()
  const now = useClock().getTime()
  const [state, setState] = useLocalStorage<PomodoroState>(
    'zen:pomodoro',
    idlePomodoro('focus'),
  )
  const dispatch = (action: PomodoroAction) =>
    setState((prev) => pomodoroReducer(prev, action))

  const { mode, endsAt } = state
  const finished = endsAt !== null && now >= endsAt

  useEffect(() => {
    if (!finished) return
    setState((prev) => pomodoroReducer(prev, { type: 'TICK', now: Date.now() }))
    if (Date.now() - endsAt > NOTIFY_WITHIN_MS) return
    playChime()
    blinkTitleUntilFocus(
      mode === 'focus'
        ? t('zen.pomodoro.focusDone')
        : t('zen.pomodoro.breakDone'),
    )
  }, [finished, endsAt, mode, setState, t])

  return {
    mode,
    running: endsAt !== null,
    remaining: getRemaining(state, now),
    start: () => {
      getAudioContext() // unlocks the chime while we're inside a click
      dispatch({ type: 'START', now: Date.now() })
    },
    pause: () => dispatch({ type: 'PAUSE', now: Date.now() }),
    reset: () => dispatch({ type: 'RESET' }),
    switchMode: (next: PomodoroMode) =>
      dispatch({ type: 'SWITCH_MODE', mode: next }),
  }
}
