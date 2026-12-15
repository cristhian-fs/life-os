import { WidgetShell } from '#/features/zen/components/widget-shell'
import { usePomodoro } from '#/features/zen/hooks/use-pomodoro'
import { formatRemaining } from '#/features/zen/lib/pomodoro'
import type { PomodoroMode } from '#/features/zen/lib/pomodoro'
import { StudyPanel } from '#/features/zen/panels'
import {
  ArrowCounterClockwiseIcon,
  PauseIcon,
  PlayIcon,
} from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

export function PomodoroWidget() {
  const { t } = useTranslation()
  const pomodoro = usePomodoro()

  return (
    <WidgetShell
      label={t('zen.pomodoro.label')}
      panel={{ title: t('routes.study'), content: <StudyPanel /> }}
      className="gap-2"
    >
      <ToggleGroup
        variant="outline"
        aria-label={t('zen.pomodoro.label')}
        value={[pomodoro.mode]}
        onValueChange={(value) => {
          if (value.length > 0) pomodoro.switchMode(value[0] as PomodoroMode)
        }}
      >
        <ToggleGroupItem value="focus">
          {t('zen.pomodoro.focus')}
        </ToggleGroupItem>
        <ToggleGroupItem value="break">
          {t('zen.pomodoro.break')}
        </ToggleGroupItem>
      </ToggleGroup>
      <p role="timer" className="text-3xl tabular-nums">
        {formatRemaining(pomodoro.remaining)}
      </p>
      <div className="flex gap-2">
        {pomodoro.running ? (
          <Button variant="outline" onClick={pomodoro.pause}>
            <PauseIcon />
            {t('zen.pomodoro.pause')}
          </Button>
        ) : (
          <Button variant="outline" onClick={pomodoro.start}>
            <PlayIcon />
            {t('zen.pomodoro.start')}
          </Button>
        )}
        <Button variant="outline" onClick={pomodoro.reset}>
          <ArrowCounterClockwiseIcon />
          {t('zen.pomodoro.reset')}
        </Button>
      </div>
    </WidgetShell>
  )
}
