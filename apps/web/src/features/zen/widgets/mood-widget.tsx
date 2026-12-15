import {
  WidgetMessage,
  WidgetShell,
} from '#/features/zen/components/widget-shell'
import { useTodayHabits } from '#/features/zen/hooks/use-today-habits'
import { getMood } from '#/features/zen/lib/mood'
import type { Mood } from '#/features/zen/lib/mood'
import { motion, useReducedMotion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Skeleton } from '@/components/ui/skeleton'

// Same command structure in every path, so motion can interpolate between them.
const MOUTHS: Record<Mood, string> = {
  sad: 'M 34 69 Q 50 55 66 69',
  neutral: 'M 34 64 Q 50 64 66 64',
  content: 'M 34 61 Q 50 73 66 61',
  happy: 'M 32 59 Q 50 84 68 59',
}

export function MoodWidget() {
  const { t } = useTranslation()
  const reduceMotion = useReducedMotion()
  const { pending, done, isLoading, isError } = useTodayHabits()
  const total = pending.length + done.length
  const mood = getMood(total === 0 ? null : done.length / total)

  return (
    <WidgetShell label={t('zen.mood.label')} className="gap-3">
      {isLoading ? (
        <Skeleton className="size-24 rounded-full" />
      ) : isError ? (
        <WidgetMessage>{t('zen.loadError')}</WidgetMessage>
      ) : (
        <>
          <svg
            viewBox="0 0 100 100"
            role="img"
            aria-label={t(`zen.mood.${mood}`)}
            className="size-28 fill-none stroke-primary"
          >
            <circle cx="50" cy="50" r="47" strokeWidth="2.5" />
            <circle
              cx="33"
              cy="44"
              r="6.5"
              className="fill-primary stroke-none"
            />
            <circle
              cx="67"
              cy="44"
              r="6.5"
              className="fill-primary stroke-none"
            />
            <motion.path
              initial={false}
              animate={{ d: MOUTHS[mood] }}
              transition={{ duration: reduceMotion ? 0 : 0.4 }}
              strokeWidth="6"
              strokeLinecap="round"
            />
          </svg>
          <p className="text-xs text-muted-foreground">
            {total === 0
              ? t('zen.mood.none')
              : t('zen.mood.progress', { done: done.length, total })}
          </p>
        </>
      )}
    </WidgetShell>
  )
}
