import { WidgetShell } from '#/features/zen/components/widget-shell'
import { useClock } from '#/features/zen/hooks/use-clock'
import { ClockIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'

export function ClockWidget() {
  const { t, i18n } = useTranslation()
  const now = useClock()
  // The locale decides 12h/24h on its own.
  const time = now.toLocaleTimeString(i18n.language, {
    hour: 'numeric',
    minute: '2-digit',
  })
  const date = now.toLocaleDateString(i18n.language, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  })

  return (
    <WidgetShell label={t('zen.clock.label')} className="gap-3">
      <ClockIcon weight="light" className="size-7 text-primary" aria-hidden />
      <time
        dateTime={now.toISOString()}
        className="text-5xl font-medium tracking-tight whitespace-nowrap tabular-nums md:text-4xl lg:text-5xl"
      >
        {time}
      </time>
      <p className="text-sm text-muted-foreground">{date}</p>
    </WidgetShell>
  )
}
